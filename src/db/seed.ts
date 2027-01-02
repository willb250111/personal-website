// Replaces every row in `projects` with the fictional seed data.
// Run with DATABASE_URL set: node src/db/seed.ts
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { z } from "zod";

import { seedProjects } from "./seed-data.ts";
import { projects } from "./schema.ts";

const requiredText = z.string().regex(/\S/, "must not be blank");

const mediaItemSchema = z.strictObject({
  kind: z.enum(["image", "video"]),
  src: requiredText,
  alt: requiredText,
  caption: requiredText.optional(),
});

const seedRowSchema = z
  .strictObject({
    slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "must be a lowercase slug"),
    title: requiredText,
    year: z.int(),
    summary: requiredText,
    problem: requiredText,
    solution: requiredText,
    lessons: requiredText,
    tags: z.array(requiredText),
    techUsed: z.array(requiredText),
    coverImage: requiredText.nullable(),
    coverAlt: z.string().nullable(),
    media: z.array(mediaItemSchema),
    githubUrl: z.url({ protocol: /^https$/ }).nullable(),
    isGroupWork: z.boolean(),
    status: z.enum(["hidden", "published"]),
    sortOrder: z.int(),
  })
  // Same rule as the projects_cover_alt_required CHECK in schema.ts.
  .refine((row) => row.coverImage === null || /\S/.test(row.coverAlt ?? ""), {
    path: ["coverAlt"],
    message: "is required when coverImage is set",
  });

// The seed deletes every project, so only these hosts are allowed. There is no override.
const LOCAL_HOSTNAMES: readonly string[] = ["localhost", "127.0.0.1", "::1", "[::1]"];
const DEFAULT_POSTGRES_PORT = 5432;

function localTarget(databaseUrl: string): { host: string[]; port: number } {
  let url: URL;
  try {
    url = new URL(databaseUrl);
  } catch {
    // The original error carries the full URL, which may contain a password.
    throw new Error("DATABASE_URL is not a valid URL.");
  }

  if (!LOCAL_HOSTNAMES.includes(url.hostname)) {
    throw new Error(
      `The seed script only runs against a local database, not "${url.hostname}".`,
    );
  }

  // Passed to postgres() so that a ?host= parameter cannot redirect the connection.
  return {
    host: [url.hostname.replace(/^\[|\]$/g, "")],
    port: Number(url.port || DEFAULT_POSTGRES_PORT),
  };
}

async function seed(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not set. Set it before running the seed script.");
  }

  const rows = z.array(seedRowSchema).parse(seedProjects);
  const client = postgres(databaseUrl, { ...localTarget(databaseUrl), max: 1 });

  try {
    await drizzle(client).transaction(async (transaction) => {
      await transaction.delete(projects);
      await transaction.insert(projects).values(rows);
    });
    console.log(`Inserted ${rows.length} projects.`);
  } finally {
    await client.end();
  }
}

seed().catch((error: unknown) => {
  console.error("Seeding failed:", error);
  process.exitCode = 1;
});
