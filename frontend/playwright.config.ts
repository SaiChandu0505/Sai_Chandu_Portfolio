import { defineConfig } from "@playwright/test";
export default defineConfig({
  workers: 1,
  timeout: 60000,
  use: {
    baseURL: "http://127.0.0.1:3050",
    reducedMotion: "reduce",
    launchOptions: {
      executablePath: process.env.CHROME_BIN,
      args: ["--no-sandbox"],
    },
  },
  webServer: {
    command: "node node_modules/next/dist/bin/next start -p 3050 -H 127.0.0.1",
    url: "http://127.0.0.1:3050",
    timeout: 60000,
  },
});
