<<<<<<< HEAD
# Chandu.dev

Sai Chandu Kaligatla’s portfolio follows his progression from Java backend engineering through React development to experiments with agentic AI. The site includes the original portrait, an interactive career timeline, three engineering case studies, a searchable public profile, the AI Lab, recognition, education, a print view and an encrypted contact inbox.

![Portfolio homepage](docs/screenshots/home-1440.png)

## Start here

Open **Chandu-Portfolio.html** in a browser to try the offline edition. It includes the portrait, local fonts, route navigation, deterministic search and a downloadable public PDF. Its contact form validates only. Use the email link to reach Chandu. It has no access to the live MCP tools, GitHub API or a hosted model.

If a viewer blocks scripts, the HTML file still displays the public profile, expandable case studies and a native video player. For the full interactive experience, download the HTML and open it in a browser. Blocking storage only affects whether the theme is remembered after closing the tab. The offline edition uses a 960 × 540 video with the original AAC narration. The web project retains the 1280 × 720 MP4.

For the full stack use Docker with Compose v2, OpenSSL and a POSIX shell, including WSL on Windows. In the extracted project directory run

```sh
sh setup.sh
docker compose up --build
```

Open http://localhost:3000 and allow time for the database and backend health checks. The UI can come up first. Use `docker compose ps` to inspect health and `docker compose down` to stop without removing data. setup.sh generates random database credentials and a contact encryption key in a private .env. Keep this file with your backups. Initial database passwords are applied on first volume creation only. Never commit .env. No paid service is enabled by default.

For frontend-only development install Node 24, then run the following. The frontend also works while both servers are offline.

```sh
cd frontend
npm ci
npm run dev
```

## About Me video

Select **Watch intro** in the hero or About section. The 54-second video uses Chandu’s own recording with reduced environmental noise, softer breaths and balanced speech levels. The MP4 includes AAC narration, six timed chapters and open captions. Visitors can pause, mute, seek, replay or read the transcript. The HTML edition includes the video and works offline. The hosted site loads it on request.

The cleaned master and matching SubRip file are in `assets`. Update `frontend/app/intro.json` to change caption cues, duration and chapter boundaries. Times are in seconds from the beginning of the WAV. Edit `frontend/film/scenes.js` for chapter graphics. From `frontend`, with npm dependencies, Chromium and FFmpeg with libx264 installed, run

```sh
npx playwright install chromium
node film/render.mjs ../assets/Chandu-Voiceover.wav
npm run build
npm run preview
```

Set `CHROME_BIN` to select an existing Chromium executable. When updating the narration, regenerate the matching SRT and check the captions and audio together.

## Project map

| Path | Responsibility |
|---|---|
| frontend/app | Next.js App Router, layout, React UI, CSS, section routes, metadata and private upstream proxy |
| frontend/public | Original portrait, public résumé PDF and captioned introduction |
| frontend/tests | Playwright navigation, responsive, theme, accessibility, form, chat and download checks |
| frontend/preview.mjs | Offline bundler. Run npm run preview after npm run build with FFmpeg and libx264 available |
| backend | Java 21, Maven, Spring Boot, Security, JPA, Flyway migrations and JUnit tests |
| ai-service | Python 3.12, FastAPI, LangGraph, MCP server/client, retrieval, providers and evaluations |
| shared | Public JSON, search policy, release switches and PDF generator |
| infrastructure | Database initialization and local offline inbox reader |
| tests | Smoke checks against an isolated full deployment |
| docs | Architecture, deployment, threat notes, API contract, design board, screenshots and file index |
| .github/workflows | Builds, checks, container startup and vulnerability scanning |
| compose.yaml, setup.sh, .env.example | Local deployment and configuration |

## Navigation

The home page contains all major sections. Direct routes include /about, /experience, /skills, /projects, /projects/ecommerce-microservices, /projects/authfy, /projects/ai-portfolio, /ai-lab, /achievements, /education, /resume and /contact. Press Ctrl+K or Cmd+K for navigation and Escape to close a dialog.

![AI Lab during a real search without model credentials](docs/screenshots/live-chat.png)

## Operation and customization

- [Setup, content and inbox](docs/operations.md)
- [Architecture](docs/architecture.md) and [OpenAPI](docs/openapi.yaml)
- [Assistant, MCP and retrieval](docs/ai-design.md)
- [Security and privacy](docs/security.md)
- [Hosting scenarios and costs](docs/deployment.md)
- [Verification and limitations](docs/delivery.md)
- [Complete file index](docs/files.txt)

The site uses Chandu.dev as a brand. It makes no domain ownership or job availability claim.
=======
# Sai_Chandu_Portfolio
>>>>>>> bcef63eae1db2a6951f36e8103c1a47460645237
