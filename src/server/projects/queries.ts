import "server-only";

import { and, asc, eq } from "drizzle-orm";

import { db } from "@/db";
import { projects } from "@/db/schema";

import {
  slugSchema,
  validDetail,
  validSummaries,
  type ProjectDetail,
  type ProjectSummary,
} from "./dto";

const isPublished = eq(projects.status, "published");

function logRepair(message: string): void {
  console.warn("[projects] repaired project: " + message);
}

function logLeftOut(message: string): void {
  console.error("[projects] left out project: " + message);
}

export async function listPublishedProjects(): Promise<ProjectSummary[]> {
  const rows = await db
    .select()
    .from(projects)
    .where(isPublished)
    .orderBy(asc(projects.sortOrder), asc(projects.id));

  return validSummaries(rows, logRepair, logLeftOut);
}

/** Returns null for an invalid, unknown or hidden slug, or a project that cannot be repaired. */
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

  return row ? validDetail(row, logRepair, logLeftOut) : null;
}
