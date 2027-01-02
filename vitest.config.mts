import { fileURLToPath } from "node:url";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// The local Docker database (docker-compose.yml). CI sets its own DATABASE_URL.
const LOCAL_DATABASE_URL = "postgres://postgres:postgres@localhost:5433/personal_website";

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
    alias: {
      "server-only": fileURLToPath(new URL("./tests/support/server-only.ts", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    include: ["tests/unit/**/*.test.{ts,tsx}", "tests/projects/**/*.test.{ts,tsx}"],
    setupFiles: ["tests/unit/setup.ts"],
    env: {
      DATABASE_URL: process.env.DATABASE_URL ?? LOCAL_DATABASE_URL,
    },
  },
});
