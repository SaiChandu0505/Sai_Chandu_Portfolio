# Delivery report · 1 January 2027

## Implemented and verified locally

- The portrait is the supplied original with an SVG clipping path. The hero, connected career cards, skill filters, timeline, interactive case studies, AI Lab, achievements, education, résumé and contact sections use the supplied profile. Experience is calculated in whole calendar months from May 2022. In January 2027 that is four years and eight months. The public site omits the phone, client identities, internal application name and availability badge.
- Next.js 16.5.3 production build and strict TypeScript checks passed. Prettier checks passed. npm audit --omit=dev returned zero reported vulnerabilities at the time of the run. This is not a security guarantee.
- Seventeen Playwright tests passed, including a regression check for blocked browser storage. They cover introduction video playback, embedded audio playback and mute controls, the transcript without device voices, 3D card tilt, smooth return, filtered skill cards, a portrait, halo and glow that stay in place on pointer movement and respond to scrolling, button alignment, gradual column-by-column fades, repeated scroll reveals in both directions, mid-fade reversals, keyboard focus during reveals, animated hover and release, keyboard presses, touch taps, reduced motion, viewport widths, navigation, theme, command palette, validation, fallback chat, Authfy flow, PDF and an automated home-page axe scan. The selected rules reported no violations. Chromium screenshots at 1920, 1440, 1024, 768, 390 and 360 pixels had matching document widths. See screenshots for 20 captures. The scan is not a WCAG certification. Lighthouse and cross-browser testing remain open.
- Maven packaged the Spring Boot 4.2.1 application on Java 21. Two JUnit tests passed. A separate real API run returned 400 for malformed and honeypot input and 201 for a valid message. A database check confirmed one encrypted record with no plaintext message. The browser also submitted an isolated test record. Flyway and the health endpoint worked.
- Forty Python tests passed, including 36 evaluation questions, actual stdio MCP tools, streaming, a mocked model, guard cases and a disposable PostgreSQL 17 database with pgvector and synthetic vectors. Running the public résumé ingestion twice returned 35 approved passages on both runs. The evaluation set exercises a limited vocabulary.
- The native multi-service smoke script passed against the built frontend, Java API, FastAPI and PostgreSQL. It exercised profile, project and assistant routes, denied paths, submission validation, storage and a streamed project answer. Chromium also displayed a real source-linked search result and executed an MCP demonstration. The standalone HTML passed a separate browser check for local chat, navigation and PDF download.
- Local execution used an extracted JDK and PostgreSQL distribution, loopback-only test services and a Chromium binary. This sandbox restricts network-interface enumeration, so the test launcher supplied an empty interface list to Node and explicitly bound loopback. No host-specific overrides are included in the release.

## Implemented but unverified in the target environment

- Dockerfiles, Compose and GitHub Actions are provided. YAML was parsed. No Docker engine was available. Image builds, container health checks and CI have not run here. Run the isolated checks in operations.md before publishing.
- No live Claude, OpenAI, embedding or mail delivery tests. Provider selection needs your own credentials and a budget. The default uses exact public text. The model mode selects passages and does not compose unrestricted prose. Conversation history is per panel for the current session. The UI reports a local search if upstream chat is unreachable.
- Public GitHub fetching and caching are implemented. Live upstream results and rate limits were not verified. The profile links remain available. No LeetCode statistics are claimed.
- Opt-in personal fields, SMTP operator forwarding, retention expiry, backup recovery and real cloud operation need operator testing. SMTP forwarding is manual. No paid resources, public site or deployment were created.

## Assets and scope

The original LaTeX was pasted with broken Markdown delimiters and private information. The project produces a new two-page public PDF using ReportLab and an accessible HTML version. It does not redistribute the private source. No confirmed repository links for the two personal projects, project screenshots or hackathon certificate were supplied. The project uses profile links, conceptual diagrams and an award icon. The visual reference remains in docs only. The About Me video uses the original portrait, animated graphics and captions. Chandu’s own narration is embedded in the MP4. Playback is independent of the device’s voice catalog.

Deployment choices, illustrative costs, configuration, privacy and follow-up checks are documented in the linked guides in README.md. Before public launch, review the public résumé and client policy, set the actual SITE_URL, protect the environment file and backups, run container CI, configure TLS and verify the contact inbox. Optional accounts are unnecessary for local use.

## About Me playback

The 54-second video uses H.264 visuals and a 48 kHz AAC voice track. Six chapters and 17 captions follow the actual delivery. The transcript and captions use the approved spelling of names and technical terms. The source audio has been filtered for low-frequency wind and ambient noise. Breaths and isolated mouth noises have been attenuated, with gentle equalization and level control. The 48 kHz master is included in the assets directory. The original phone recording is excluded.

## Restricted file previews

The original single-file edition could mount and then disappear when the theme preference could not be read. Theme storage is now optional. The HTML includes the public profile and a native media player even without JavaScript. Chromium checks covered direct file opening, an isolated iframe that denies storage and a frame without script execution at desktop and mobile sizes. The compact offline video and the full-resolution source have identical encoded audio.
