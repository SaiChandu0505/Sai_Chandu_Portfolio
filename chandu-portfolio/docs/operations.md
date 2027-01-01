# Local setup and maintenance

## Containers

Run setup.sh from the repository root with OpenSSL installed, review .env, then run docker compose up --build. The services use one internal Docker network and one PostgreSQL volume. Only the Next.js application is bound on loopback. Use docker compose logs api ai to diagnose startup. Database initialization creates separate portfolio and ai roles. The Spring service applies Flyway and the Python service rebuilds passages on container start. A preexisting volume needs manual role/schema setup if it predates this application.

## Native execution

Use Node 24 and npm, JDK 21, Maven 3.9, Python 3.12 and PostgreSQL 17 with pgvector. From the root generate the development .env, then load only the necessary environment variables into each process. The Compose network hostnames must be replaced with localhost outside Docker.

1. Create a database named portfolio. Run the SQL from infrastructure/init.sh as a provisioning user, passing the generated api and agent passwords to psql. This installs vector and creates the portfolio and ai roles with their own schemas.
2. In backend set DATABASE_PASSWORD, CONTACT_KEY and optionally GITHUB_TOKEN. The default JDBC URL is jdbc:postgresql://localhost:5432/portfolio?currentSchema=portfolio and the user is portfolio. Run `mvn spring-boot:run`.
3. In ai-service create and activate a virtual environment. Run `pip install -r requirements.txt`. Set AI_DATABASE_URL to postgresql://ai:YOUR_GENERATED_AI_PASSWORD@localhost:5432/portfolio. Run `python knowledge.py --resume` and `uvicorn app:app --port 8000`. Omit both the URL and ingestion for in-memory search. See ai-design.md for optional model settings.
4. In frontend run `npm ci && npm run build && npm start`. Set SITE_URL to the final origin before the production build for canonical links and sitemap. The API_URL and AI_URL defaults are http://127.0.0.1:8080 and http://127.0.0.1:8000. These are server-only.
5. Open the home page on port 3000. Check /api/v1/profile and /api/v1/ai/status. Spring health is available internally at /actuator/health.

## Verification

```sh
(cd frontend && npm ci && npm run lint && npm run build && npm run check && npx playwright install chromium && npm test)
(cd backend && mvn -B verify)
(cd ai-service && python -m pytest -q)
```

The database test is opt-in. Set TEST_DATABASE=1 and AI_DATABASE_URL to a disposable database with the vector extension and ai schema. It replaces the test index. For the system smoke test start a fresh isolated deployment, then run `ISOLATED_TEST=yes python tests/system.py`. That test creates a synthetic encrypted inquiry. Do not point it at a public service.

## Public content

Edit shared/profile.json in reverse chronological order. Keep slug changes synchronized with MCP input validation and the evaluation set. The contact email lives in the JSON, never in a separate service. Update search rules and evaluation examples together. The privacy options in shared/visibility.json are off. See security.md before changing them.

With ReportLab installed run `python shared/resume.py` from the repository root. The generated public document intentionally omits client names, phone, internal identifiers and the disputed years claim. The résumé uses the supplied text reorganized for a public audience. The LaTeX dependencies were incomplete in the build environment. For the private original, repair copied Markdown fences and links, install TeX Live with geometry, TeX Gyre, titlesec, enumitem and microtype, and run `latexmk -pdf -interaction=nonstopmode resume.tex` outside the public repository. Do not publish that private file.

Rebuild the frontend and offline edition after a content edit. Run `cd frontend && npm run build && npm run preview`. For Compose, rebuild all images to refresh embedded JSON. Inspect PDF and HTML and check for accidental disclosure before publishing. The original portrait is served intact. Changing it requires adjusting the SVG outline in Hero.tsx.

## Inbox

Stored does not mean emailed. Read records only from a trusted administrator shell. Install cryptography locally and export the matching CONTACT_KEY privately. The following reads up to 20 recent rows. Do not log the output.

```sh
docker compose exec -T db psql -U owner -d portfolio -Atc "select submitted,encode(payload,'hex') from portfolio.contact_submission order by submitted desc limit 20" | python infrastructure/inbox.py
```

An optional operator command forwards selected rows via authenticated SMTP over TLS. Supply SMTP_HOST, SMTP_PORT, SMTP_USERNAME, SMTP_PASSWORD and SMTP_TO in the operator environment, filter the query to the selected submission and append --forward to the Python command only when authorized. The command has no automatic deduplication. Relay acceptance does not confirm inbox delivery. The website itself never sends email.
