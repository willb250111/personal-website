import "server-only";

import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema";

type Database = PostgresJsDatabase<typeof schema>;

// The client lives on globalThis so hot reloads do not open new connection pools.
const globalForDb = globalThis as typeof globalThis & {
  postgresClient?: postgres.Sql;
};

let database: Database | undefined;

function getClient(): postgres.Sql {
  if (globalForDb.postgresClient) {
    return globalForDb.postgresClient;
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not set. The database cannot be used without it.");
  }

  globalForDb.postgresClient = postgres(databaseUrl);
  return globalForDb.postgresClient;
}

function getDatabase(): Database {
  database ??= drizzle(getClient(), { schema });
  return database;
}

// Connects on first use, so importing this file works without a database.
export const db = new Proxy({} as Database, {
  get(_target, property) {
    const target = getDatabase();
    const value: unknown = Reflect.get(target, property, target);
    return typeof value === "function" ? value.bind(target) : value;
  },
});
