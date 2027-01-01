package dev.chandu;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import tools.jackson.databind.ObjectMapper;

class PortfolioTest {
  @Test
  void validation() {
    try (var f = jakarta.validation.Validation.buildDefaultValidatorFactory()) {
      assertTrue(f.getValidator().validate(new Message("", "bad", "a", "tiny", "bot")).size() >= 5);
    }
  }

  @Test
  void submission() throws Exception {
    var inbox = mock(Inbox.class);
    var mapper = new ObjectMapper();
    var store =
        new Store(inbox, mapper, java.util.Base64.getEncoder().encodeToString(new byte[32]));
    var api = new Api(store, mapper);
    assertEquals("authfy", api.project("authfy").get("slug").asString());
    assertThrows(
        org.springframework.web.server.ResponseStatusException.class, () -> api.project("missing"));
    assertEquals(
        "stored",
        api.submit(new Message("Ada", "ada@example.org", "Subject", "Hello world", ""))
            .get("status"));
    var arg = ArgumentCaptor.forClass(ContactSubmission.class);
    verify(inbox).save(arg.capture());
    assertFalse(new String(arg.getValue().payload).contains("Hello world"));
    api.expires = Long.MAX_VALUE;
    assertTrue(api.github().isEmpty());
  }
}
