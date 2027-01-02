import { defineConfig, devices } from "@playwright/test";

import { PHONE_TAG } from "./tests/e2e/helpers";

const PORT = 3100;
const BASE_URL = `http://localhost:${PORT}`;
const isCI = Boolean(process.env.CI);

// CI runs `npm run build` as its own step, so it only needs to start the server.
// Locally, build first so the tests never run against a stale build.
const serverCommand = isCI
  ? `npm run start -- --port ${PORT}`
  : `npm run build && npm run start -- --port ${PORT}`;

// The local Docker database (docker-compose.yml). CI sets its own DATABASE_URL.
const LOCAL_DATABASE_URL = "postgres://postgres:postgres@localhost:5433/personal_website";

export default defineConfig({
  testDir: "tests",
  // Only browser specs. Vitest owns the *.test.ts files.
  testMatch: ["e2e/**/*.spec.ts", "projects/e2e/**/*.spec.ts"],
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    // Only the 375px checks run in WebKit as well.
    { name: "webkit", use: { ...devices["Desktop Safari"] }, grep: new RegExp(PHONE_TAG) },
  ],
  webServer: {
    command: serverCommand,
    url: BASE_URL,
    reuseExistingServer: false,
    timeout: 180_000,
    env: { DATABASE_URL: process.env.DATABASE_URL ?? LOCAL_DATABASE_URL },
  },
});
