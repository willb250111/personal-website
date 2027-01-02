import { describe, expect, test } from "vitest";

import type { Project } from "@/db/schema";
import { toProjectDetail, toProjectSummary } from "@/server/projects/dto";

const SUMMARY_FIELDS = [
  "slug",
  "title",
  "year",
  "summary",
  "tags",
  "techUsed",
  "coverImage",
  "coverAlt",
  "githubUrl",
  "isGroupWork",
];
const DETAIL_FIELDS = [...SUMMARY_FIELDS, "problem", "solution", "lessons", "media"];

const MAPPERS = [
  { name: "toProjectSummary", map: toProjectSummary },
  { name: "toProjectDetail", map: toProjectDetail },
];

/** A complete, valid, fictional database row. */
function projectRow(overrides: Partial<Project> = {}): Project {
  return {
    id: 987654,
    slug: "sample-widget",
    title: "Sample Widget",
    year: 2024,
    summary: "SENTINEL-SUMMARY",
    problem: "SENTINEL-PROBLEM",
    solution: "SENTINEL-SOLUTION",
    lessons: "SENTINEL-LESSONS",
    tags: ["systems"],
    techUsed: ["TypeScript"],
    coverImage: "/projects/placeholder-cover.svg",
    coverAlt: "Placeholder cover for Sample Widget",
    media: [
      {
        kind: "image",
        src: "/projects/placeholder-cover.svg",
        alt: "Placeholder screenshot of Sample Widget",
        caption: "First screen",
      },
    ],
    githubUrl: "https://github.com/example/sample-widget",
    isGroupWork: true,
    status: "published",
    sortOrder: 3,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    updatedAt: new Date("2026-01-02T00:00:00Z"),
    ...overrides,
  };
}

function errorMessageFrom(action: () => unknown): string {
  try {
    action();
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
  throw new Error("Expected the mapper to throw, but it returned a value.");
}

describe("project DTOs: fields", () => {
  test("AC1: toProjectSummary returns exactly the public summary fields with the row's values", () => {
    const row = projectRow();

    const summary = toProjectSummary(row);

    expect(Object.keys(summary).sort()).toEqual([...SUMMARY_FIELDS].sort());
    expect(summary).toEqual({
      slug: row.slug,
      title: row.title,
      year: row.year,
      summary: row.summary,
      tags: row.tags,
      techUsed: row.techUsed,
      coverImage: row.coverImage,
      coverAlt: row.coverAlt,
      githubUrl: row.githubUrl,
      isGroupWork: row.isGroupWork,
    });
  });

  test("AC4: toProjectDetail adds problem, solution, lessons and media, and nothing internal", () => {
    const row = projectRow();

    const detail = toProjectDetail(row);

    expect(Object.keys(detail).sort()).toEqual([...DETAIL_FIELDS].sort());
    expect(detail).toMatchObject({
      problem: row.problem,
      solution: row.solution,
      lessons: row.lessons,
      techUsed: row.techUsed,
      media: row.media,
    });
  });
});

describe.each(MAPPERS)("$name: GitHub link", ({ map }) => {
  test("AC6: a null githubUrl stays null", () => {
    expect(map(projectRow({ githubUrl: null })).githubUrl).toBeNull();
  });

  test.each(["", "   ", "\n\t"])("AC6: a blank githubUrl %j becomes null", (githubUrl) => {
    expect(map(projectRow({ githubUrl })).githubUrl).toBeNull();
  });

  test.each([
    "http://github.com/example/sample-widget",
    "javascript:alert(1)",
    "github.com/example/sample-widget",
    "not a url",
  ])("AC6: throws, naming the slug, for the non-https githubUrl %j", (githubUrl) => {
    expect(() => map(projectRow({ githubUrl }))).toThrow("sample-widget");
  });
});

describe.each(MAPPERS)("$name: alt text", ({ map }) => {
  test.each(["", "   "])("AC8: throws when a media item's alt is %j", (alt) => {
    const media: Project["media"] = [
      { kind: "image", src: "/projects/a.svg", alt: "A described image" },
      { kind: "image", src: "/projects/b.svg", alt },
    ];

    expect(() => map(projectRow({ media }))).toThrow("sample-widget");
  });

  test.each([null, "", "   "])("AC8: throws when a cover image has coverAlt %j", (coverAlt) => {
    expect(() => map(projectRow({ coverAlt }))).toThrow("sample-widget");
  });

  test("AC8: accepts a project with no cover image and no cover alt", () => {
    const result = map(projectRow({ coverImage: null, coverAlt: null }));

    expect(result.coverImage).toBeNull();
    expect(result.coverAlt).toBeNull();
  });

  test("AC8: the error names the project but does not dump the row", () => {
    const row = projectRow({ coverAlt: "" });

    const message = errorMessageFrom(() => map(row));

    expect(message).toContain(row.slug);
    for (const value of [row.summary, row.problem, row.solution, row.lessons, String(row.id)]) {
      expect(message).not.toContain(value);
    }
  });
});
