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

const mediaItemSchema = z.object({
  kind: z.enum(["image", "video"]),
  src: requiredText,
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
  coverImage: requiredText.nullable(),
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

// Reports a row that cannot be converted, so one bad project never hides the others.
function convertOrReport<Output>(
  convert: () => Output,
  report: (error: Error) => void,
): Output | null {
  try {
    return convert();
  } catch (error) {
    report(error instanceof Error ? error : new Error("Project conversion failed."));
    return null;
  }
}

export function validSummaries(rows: Project[], report: (error: Error) => void): ProjectSummary[] {
  return rows.flatMap((row) => {
    const summary = convertOrReport(() => toProjectSummary(row), report);
    return summary ? [summary] : [];
  });
}

export function validDetail(row: Project, report: (error: Error) => void): ProjectDetail | null {
  return convertOrReport(() => toProjectDetail(row), report);
}
