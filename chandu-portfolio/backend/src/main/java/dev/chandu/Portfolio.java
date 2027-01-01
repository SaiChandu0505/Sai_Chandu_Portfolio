package dev.chandu;

import jakarta.persistence.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.net.*;
import java.net.http.*;
import java.nio.file.*;
import java.security.SecureRandom;
import java.time.*;
import java.util.*;
import javax.crypto.Cipher;
import javax.crypto.spec.*;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.*;
import org.springframework.scheduling.annotation.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.*;

@SpringBootApplication
@EnableScheduling
public class Portfolio {
  public static void main(String[] args) {
    SpringApplication.run(Portfolio.class, args);
  }

  @Bean
  SecurityFilterChain filter(HttpSecurity http) throws Exception {
    return http.csrf(c -> c.ignoringRequestMatchers("/api/v1/contact"))
        .authorizeHttpRequests(
            a ->
                a.dispatcherTypeMatchers(jakarta.servlet.DispatcherType.ERROR)
                    .permitAll()
                    .requestMatchers(HttpMethod.GET, "/actuator/health", "/api/v1/**")
                    .permitAll()
                    .requestMatchers(HttpMethod.POST, "/api/v1/contact")
                    .permitAll()
                    .anyRequest()
                    .denyAll())
        .build();
  }
}

record Message(
    @NotBlank @Size(min = 2, max = 80) String name,
    @NotBlank @Email @Size(max = 180) String email,
    @NotBlank @Size(min = 3, max = 120) String subject,
    @NotBlank @Size(min = 10, max = 2000) String message,
    @Size(max = 0) String website) {}

@Entity
class ContactSubmission {
  @Id UUID id = UUID.randomUUID();
  Instant submitted = Instant.now();
  byte[] payload;
}

interface Inbox extends JpaRepository<ContactSubmission, UUID> {
  long deleteBySubmittedBefore(Instant limit);
}

@Service
class Store {
  final Inbox db;
  final ObjectMapper mapper;
  final byte[] key;

  Store(
      Inbox db,
      ObjectMapper mapper,
      @org.springframework.beans.factory.annotation.Value("${CONTACT_KEY}") String secret) {
    this.db = db;
    this.mapper = mapper;
    key = Base64.getDecoder().decode(secret);
    if (key.length != 32) throw new IllegalArgumentException("Expected a 32-byte contact key");
  }

  void save(Message message) throws Exception {
    byte[] iv = new byte[12];
    new SecureRandom().nextBytes(iv);
    Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
    cipher.init(Cipher.ENCRYPT_MODE, new SecretKeySpec(key, "AES"), new GCMParameterSpec(128, iv));
    byte[] encrypted = cipher.doFinal(mapper.writeValueAsBytes(message));
    var row = new ContactSubmission();
    row.payload =
        java.nio.ByteBuffer.allocate(12 + encrypted.length).put(iv).put(encrypted).array();
    db.save(row);
  }

  @Scheduled(fixedDelay = 86400000)
  @Transactional
  public void purge() {
    db.deleteBySubmittedBefore(
        Instant.now()
            .minus(
                Duration.ofDays(
                    Long.parseLong(System.getenv().getOrDefault("RETENTION_DAYS", "90")))));
  }
}

@RestController
@RequestMapping("/api/v1")
class Api {
  final Store store;
  final JsonNode data;
  final ObjectMapper mapper;
  long minute, expires;
  int count;
  List<JsonNode> cache = List.of();

  Api(Store store, ObjectMapper mapper) throws Exception {
    this.store = store;
    this.mapper = mapper;
    data =
        mapper.readTree(
            Files.readString(
                Path.of(System.getenv().getOrDefault("PROFILE_PATH", "../shared/profile.json"))));
  }

  @GetMapping("/{section:profile|experience|skills|projects|achievements|education}")
  JsonNode section(@PathVariable String section) {
    return data.get(section);
  }

  @GetMapping("/projects/{slug}")
  JsonNode project(@PathVariable String slug) {
    for (JsonNode p : data.get("projects")) if (slug.equals(p.get("slug").asString())) return p;
    throw new ResponseStatusException(HttpStatus.NOT_FOUND);
  }

  @PostMapping(value = "/contact", consumes = "application/json")
  @ResponseStatus(HttpStatus.CREATED)
  Map<String, String> submit(@RequestBody @Valid Message message) throws Exception {
    synchronized (this) {
      long now = System.currentTimeMillis() / 60000;
      if (now != minute) {
        minute = now;
        count = 0;
      }
      if (++count > 20) throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS);
    }
    store.save(message);
    return Map.of("status", "stored");
  }

  @GetMapping("/github")
  synchronized List<JsonNode> github() {
    if (System.currentTimeMillis() < expires) return cache;
    expires = System.currentTimeMillis() + 120000;
    try {
      String user = URI.create(data.get("contact").get("GitHub").asString()).getPath();
      String base = "https://api.github.com/users" + user;
      var client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build();
      JsonNode profile = read(client, base);
      if (!user.equalsIgnoreCase("/" + profile.get("login").asString())) return cache;
      var items = new ArrayList<JsonNode>();
      for (var repo : read(client, base + "/repos?sort=updated&per_page=6")) {
        if (repo.get("html_url").asString().startsWith("https://github.com/")) items.add(repo);
      }
      cache = items;
      expires = System.currentTimeMillis() + 3600000;
    } catch (Exception e) {
      org.slf4j.LoggerFactory.getLogger(Api.class).warn("GitHub temporarily unavailable");
    }
    return cache;
  }

  JsonNode read(HttpClient client, String url) throws Exception {
    var req =
        java.net.http.HttpRequest.newBuilder(URI.create(url))
            .timeout(Duration.ofSeconds(4))
            .header("Accept", "application/vnd.github+json");
    String token = System.getenv("GITHUB_TOKEN");
    if (token != null && !token.isBlank()) req.header("Authorization", "Bearer " + token);
    var response = client.send(req.build(), HttpResponse.BodyHandlers.ofString());
    if (response.statusCode() != 200) throw new java.io.IOException();
    return mapper.readTree(response.body());
  }
}

@RestControllerAdvice
class InvalidRequest {
  @ExceptionHandler({
    org.springframework.web.bind.MethodArgumentNotValidException.class,
    org.springframework.http.converter.HttpMessageNotReadableException.class
  })
  @ResponseStatus(HttpStatus.BAD_REQUEST)
  Map<String, String> invalid() {
    return Map.of("error", "Invalid submission");
  }
}
