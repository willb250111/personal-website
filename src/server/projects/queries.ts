import "server-only";

import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { projects } from "@/db/schema";

import {
  toProjectDetail,
  toProjectSummary,
  type ProjectDetail,
  type ProjectSummary,
} from "./dto";

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const SLUG_MAX_LENGTH = 100;

const slugSchema = z.string().max(SLUG_MAX_LENGTH).regex(SLUG_PATTERN);

const isPublished = eq(projects.status, "published");

export async function listPublishedProjects(): Promise<ProjectSummary[]> {
  const rows = await db
    .select()
    .from(projects)
    .where(isPublished)
    .orderBy(asc(projects.sortOrder), asc(projects.id));

  return rows.map(toProjectSummary);
}

/** Returns null for an invalid, unknown or hidden slug. */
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

  return row ? toProjectDetail(row) : null;
}
