// The only project fields that may leave the server. Zod strips every other column.
import { z } from "zod";

import type { Project } from "@/db/schema";

const requiredText = z.string().regex(/\S/, "must not be blank");

// A blank link means "no link". Anything else must be an https URL.
const githubUrlSchema = z
  .string()
  .nullable()
  .transform((url) => (url?.trim() ? url : null))
  .pipe(z.url({ protocol: /^https$/ }).nullable());

// A path on this site: one leading "/" (not "//") and no backslash. next/image throws on others.
const sitePathSchema = z.string().regex(/^\/(?!\/)[^\\]*$/, "must be a site path");

const mediaItemSchema = z.object({
  kind: z.enum(["image", "video"]),
  src: sitePathSchema,
  alt: requiredText,
  caption: z.string().optional(),
});

const summaryFields = z.object({
  slug: requiredText,
  title: requiredText,
  year: z.int(),
  summary: requiredText,
  tags: z.array(requiredText),
  techUsed: z.array(requiredText),
  coverImage: sitePathSchema.nullable(),
  coverAlt: z.string().nullable(),
  githubUrl: githubUrlSchema,
  isGroupWork: z.boolean(),
});

const detailFields = summaryFields.extend({
  problem: requiredText,
  solution: requiredText,
  lessons: requiredText,
  media: z.array(mediaItemSchema),
});

function hasRequiredCoverAlt(project: {
  coverImage: string | null;
  coverAlt: string | null;
}): boolean {
  return project.coverImage === null || /\S/.test(project.coverAlt ?? "");
}

const coverAltIssue = {
  path: ["coverAlt"],
  message: "is required when coverImage is set",
};

export const projectSummarySchema = summaryFields.refine(hasRequiredCoverAlt, coverAltIssue);
export const projectDetailSchema = detailFields.refine(hasRequiredCoverAlt, coverAltIssue);

export type ProjectSummary = z.infer<typeof projectSummarySchema>;
export type ProjectDetail = z.infer<typeof projectDetailSchema>;

// The error lists field paths only, so row contents never reach the logs.
function parseRow<Output>(schema: z.ZodType<Output>, row: Project): Output {
  const result = schema.safeParse(row);
  if (result.success) {
    return result.data;
  }

  const fields = result.error.issues.map((issue) => issue.path.join("."));
  throw new Error(`Invalid project "${row.slug}": check ${fields.join(", ")}.`);
}

// Validates the whole row first, so a project with bad media never reaches the carousel.
export function toProjectSummary(row: Project): ProjectSummary {
  return projectSummarySchema.parse(parseRow(projectDetailSchema, row));
}

export function toProjectDetail(row: Project): ProjectDetail {
  return parseRow(projectDetailSchema, row);
}

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const SLUG_MAX_LENGTH = 100;

// A slug that can be used in a project page address.
export const slugSchema = z.string().max(SLUG_MAX_LENGTH).regex(SLUG_PATTERN);

const MISSING_TEXT = "Details coming soon.";

function titleFromSlug(slug: string): string {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function textOr(value: string, fallback: string): string {
  return requiredText.safeParse(value).success ? value : fallback;
}

// Returns the same array when nothing is dropped, so an unchanged field is not reported.
function keepValid<Item>(items: Item[], schema: z.ZodType): Item[] {
  const kept = items.filter((item) => schema.safeParse(item).success);
  return kept.length === items.length ? items : kept;
}

// Builds a repaired copy of the row and names the fields that changed.
function repairRow(row: Project): { repaired: Project; fields: string[] } {
  const hasCover =
    sitePathSchema.safeParse(row.coverImage).success && requiredText.safeParse(row.coverAlt).success;

  const fixes = {
    title: textOr(row.title, titleFromSlug(row.slug)),
    summary: textOr(row.summary, MISSING_TEXT),
    problem: textOr(row.problem, MISSING_TEXT),
    solution: textOr(row.solution, MISSING_TEXT),
    lessons: textOr(row.lessons, MISSING_TEXT),
    tags: keepValid(row.tags, requiredText),
    techUsed: keepValid(row.techUsed, requiredText),
    coverImage: hasCover ? row.coverImage : null,
    // Without an image the alt text is never shown, so it is only cleared along with one.
    coverAlt: hasCover || row.coverImage === null ? row.coverAlt : null,
    media: Array.isArray(row.media) ? keepValid(row.media, mediaItemSchema) : [],
    githubUrl: githubUrlSchema.safeParse(row.githubUrl).success ? row.githubUrl : null,
  } satisfies Partial<Project>;

  const fields = Object.entries(fixes)
    .filter(([field, value]) => value !== row[field as keyof typeof fixes])
    .map(([field]) => field);

  return { repaired: { ...row, ...fixes }, fields };
}

type Report = (message: string) => void;

// Messages name the slug and fields only, so row contents never reach the logs.
function repairAndConvert<Output>(
  row: Project,
  convert: (repaired: Project) => Output,
  report: Report,
  reportLeftOut: Report,
): Output | null {
  if (!slugSchema.safeParse(row.slug).success) {
    reportLeftOut(`Unusable slug ${JSON.stringify(row.slug)}.`);
    return null;
  }

  const { repaired, fields } = repairRow(row);

  // A fault that cannot be repaired leaves out this project only, never the others.
  try {
    const output = convert(repaired);
    if (fields.length > 0) {
      report(`"${row.slug}": ${fields.join(", ")}.`);
    }
    return output;
  } catch (error) {
    reportLeftOut(error instanceof Error ? error.message : `Could not convert "${row.slug}".`);
    return null;
  }
}

export function validSummaries(
  rows: Project[],
  report: Report,
  reportLeftOut: Report = report,
): ProjectSummary[] {
  return rows.flatMap((row) => {
    const summary = repairAndConvert(row, toProjectSummary, report, reportLeftOut);
    return summary ? [summary] : [];
  });
}

export function validDetail(
  row: Project,
  report: Report,
  reportLeftOut: Report = report,
): ProjectDetail | null {
  return repairAndConvert(row, toProjectDetail, report, reportLeftOut);
}
