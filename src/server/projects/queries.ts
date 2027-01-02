import "server-only";

import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { projects } from "@/db/schema";

import { validDetail, validSummaries, type ProjectDetail, type ProjectSummary } from "./dto";

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const SLUG_MAX_LENGTH = 100;

const slugSchema = z.string().max(SLUG_MAX_LENGTH).regex(SLUG_PATTERN);

const isPublished = eq(projects.status, "published");

// Logs the message only, which names the slug and fields but no row contents.
function logInvalidProject(error: Error): void {
  console.error("[projects] skipped invalid project:", error.message);
}

export async function listPublishedProjects(): Promise<ProjectSummary[]> {
  const rows = await db
    .select()
    .from(projects)
    .where(isPublished)
    .orderBy(asc(projects.sortOrder), asc(projects.id));

  return validSummaries(rows, logInvalidProject);
}

/** Returns null for an invalid, unknown or hidden slug, or a project that fails validation. */
export async function getPublishedProject(slug: string): Promise<ProjectDetail | null> {
  const parsedSlug = slugSchema.safeParse(slug);
  if (!parsedSlug.success) {
    return null;
  }

  const [row] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.slug, parsedSlug.data), isPublished))
    .limit(1);

  return row ? validDetail(row, logInvalidProject) : null;
}
