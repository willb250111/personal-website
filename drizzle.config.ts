import { existsSync } from "node:fs";

import { defineConfig } from "drizzle-kit";

// Local runs read .env.local (copied from .env.example). CI and Vercel set DATABASE_URL.
const LOCAL_ENV_FILE = ".env.local";
if (!process.env.DATABASE_URL && existsSync(LOCAL_ENV_FILE)) {
  process.loadEnvFile(LOCAL_ENV_FILE);
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./src/db/migrations",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
  strict: true,
});
