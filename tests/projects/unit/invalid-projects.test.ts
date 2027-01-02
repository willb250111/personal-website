import { describe, expect, test, vi } from "vitest";

import type { Project } from "@/db/schema";
import {
  projectDetailSchema,
  toProjectDetail,
  toProjectSummary,
  validDetail,
  validSummaries,
} from "@/server/projects/dto";

const PLACEHOLDER = "/projects/placeholder-cover.svg";
const COMING_SOON = "Details coming soon.";
const GOOD_MEDIA = { kind: "image" as const, src: PLACEHOLDER, alt: "Placeholder shot" };

/** A complete, valid, fictional database row, named after its slug. */
function projectRow(slug: string, overrides: Partial<Project> = {}): Project {
  return {
    id: 987654,
    slug,
    title: `Title of ${slug}`,
    year: 2024,
    summary: "SENTINEL-SUMMARY",
    problem: "SENTINEL-PROBLEM",
    solution: "SENTINEL-SOLUTION",
    lessons: "SENTINEL-LESSONS",
    tags: ["systems"],
    techUsed: ["TypeScript"],
    coverImage: PLACEHOLDER,
    coverAlt: "Placeholder cover",
    media: [GOOD_MEDIA],
    githubUrl: null,
    isGroupWork: false,
    status: "published",
    sortOrder: 1,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    updatedAt: new Date("2026-01-02T00:00:00Z"),
    ...overrides,
  };
}

/** Converts one row, checking the result passes the strict schema. */
function repair(row: Project) {
  const report = vi.fn<(message: string) => void>();
  const detail = validDetail(row, report);

  expect(detail).not.toBeNull();
  expect(projectDetailSchema.safeParse(detail).success).toBe(true);
  return { detail: detail!, report };
}

function expectOneReport(
  report: ReturnType<typeof vi.fn<(message: string) => void>>,
  ...expected: (string | RegExp)[]
): string {
  expect(report).toHaveBeenCalledTimes(1);
  const [message] = report.mock.calls[0];
  expect(typeof message).toBe("string");
  for (const part of expected) {
    expect(message).toMatch(part);
  }
  return message;
}

describe("valid rows", () => {
  test("Bad data: valid rows are returned unchanged, in order, with no report", () => {
    const rows = [
      projectRow("first-one"),
      projectRow("second-2", { githubUrl: "https://example.com/repo" }),
    ];
    const report = vi.fn();

    expect(validSummaries(rows, report)).toEqual(rows.map((row) => toProjectSummary(row)));
    expect(validDetail(rows[1], report)).toEqual(toProjectDetail(rows[1]));
    expect(report).not.toHaveBeenCalled();
  });
});

describe("repairs", () => {
  test("Bad data: a blank title is made from the words of the slug", () => {
    const { detail, report } = repair(projectRow("paper-boat-router", { title: "  " }));

    expect(detail.title).toBe("Paper Boat Router");
    expectOneReport(report, "paper-boat-router", "title");
  });

  test.each(["summary", "problem", "solution", "lessons"] as const)(
    'Bad data: a blank %s reads "Details coming soon."',
    (field) => {
      const { detail, report } = repair(projectRow("broken-one", { [field]: " " }));

      expect(detail[field]).toBe(COMING_SOON);
      expectOneReport(report, "broken-one", field);
    },
  );

  test.each(["tags", "techUsed"] as const)("Bad data: blank %s entries are dropped", (field) => {
    const { detail, report } = repair(
      projectRow("broken-one", { [field]: ["first", "  ", "second", ""] }),
    );

    expect(detail[field]).toEqual(["first", "second"]);
    expectOneReport(report, "broken-one", field);
  });

  test.each([
    ["blank", "  "],
    ["missing", null],
  ])("Bad data: a cover image with %s alt text is removed with its alt", (_, coverAlt) => {
    const { detail, report } = repair(projectRow("broken-one", { coverAlt }));

    expect(detail.coverImage).toBeNull();
    expect(detail.coverAlt).toBeNull();
    expectOneReport(report, "broken-one", /cover(Image|Alt)/);
  });

  test.each(["src", "alt"] as const)("Bad data: media with a blank %s is dropped", (field) => {
    const last = { ...GOOD_MEDIA, alt: "Last shot" };
    const { detail, report } = repair(
      projectRow("broken-one", { media: [GOOD_MEDIA, { ...GOOD_MEDIA, [field]: "  " }, last] }),
    );

    expect(detail.media).toEqual([GOOD_MEDIA, last]);
    expectOneReport(report, "broken-one", "media");
  });

  test.each(["http://example.com/repo", "javascript:alert(1)", "not a link"])(
    "Bad data: a GitHub link that is not https (%s) is removed",
    (githubUrl) => {
      const { detail, report } = repair(projectRow("broken-one", { githubUrl }));

      expect(detail.githubUrl).toBeNull();
      const message = expectOneReport(report, "broken-one", "githubUrl");
      expect(message).not.toContain(githubUrl);
    },
  );

  // next/image throws on these: none of them is a path on this site.
  const NOT_SITE_PATHS = [
    "cover.png",
    "https://example.com/a.png",
    "//evil.example/a.png",
    "javascript:alert(1)",
  ];

  test.each(NOT_SITE_PATHS)(
    "Bad data: a cover image that is not a site path (%s) is removed with its alt",
    (coverImage) => {
      const row = projectRow("broken-one", { coverImage });
      const listReport = vi.fn<(message: string) => void>();

      const [summary] = validSummaries([row], listReport);
      const { detail, report } = repair(row);

      for (const project of [summary, detail]) {
        expect(project.coverImage).toBeNull();
        expect(project.coverAlt).toBeNull();
      }
      expectOneReport(listReport, "broken-one", "coverImage");
      expectOneReport(report, "broken-one", "coverImage");
    },
  );

  test.each(NOT_SITE_PATHS)(
    "Bad data: media with a source that is not a site path (%s) is dropped",
    (src) => {
      const sitePath = { ...GOOD_MEDIA, src: "/projects/a.png", alt: "Site path shot" };
      const { detail, report } = repair(
        projectRow("broken-one", {
          coverImage: "/projects/a.png",
          media: [GOOD_MEDIA, { ...GOOD_MEDIA, src }, sitePath],
        }),
      );

      expect(detail.media).toEqual([GOOD_MEDIA, sitePath]);
      expect(detail.coverImage).toBe("/projects/a.png");
      expectOneReport(report, "broken-one", "media");
    },
  );
});

describe("whole lists and reports", () => {
  test("Bad data: every row is listed in order, with only the faulty ones repaired", () => {
    const rows = [
      projectRow("first-one"),
      projectRow("broken-two", { summary: "" }),
      projectRow("third-one"),
      projectRow("broken-four", { coverAlt: "" }),
    ];
    const report = vi.fn<(message: string) => void>();

    const summaries = validSummaries(rows, report);

    expect(summaries.map((summary) => summary.slug)).toEqual(rows.map((row) => row.slug));
    expect(summaries[0]).toEqual(toProjectSummary(rows[0]));
    expect(summaries[1].summary).toBe(COMING_SOON);
    expect(summaries[2]).toEqual(toProjectSummary(rows[2]));
    expect(summaries[3].coverImage).toBeNull();
    expect(report).toHaveBeenCalledTimes(2);
    expect(report.mock.calls[0][0]).toContain("broken-two");
    expect(report.mock.calls[1][0]).toContain("broken-four");
  });

  test("Bad data: a row with several faults gives one report naming all fields", () => {
    const { report } = repair(
      projectRow("broken-one", {
        title: "",
        lessons: "",
        tags: [""],
        media: [{ ...GOOD_MEDIA, alt: "" }],
        githubUrl: "http://example.com/repo",
      }),
    );

    expectOneReport(report, "broken-one", "title", "lessons", "tags", "media", "githubUrl");
  });

  test("Bad data: the report does not contain the row's text", () => {
    const row = projectRow("broken-one", {
      tags: ["SENTINEL-TAG", ""],
      media: [{ ...GOOD_MEDIA, src: "", alt: "SENTINEL-ALT" }],
      coverAlt: "",
    });
    const { report } = repair(row);

    const message = expectOneReport(report, "broken-one");
    expect(message).not.toContain("SENTINEL");
    expect(message).not.toContain(row.title);
  });
});

describe("unusable slugs", () => {
  test.each(["Broken One", "broken/one", "broken--one", "-broken", ""])(
    'Bad data: a row with the slug "%s" is left out and reported once',
    (slug) => {
      const rows = [projectRow("first-one"), projectRow(slug), projectRow("third-one")];
      const listReport = vi.fn<(message: string) => void>();
      const detailReport = vi.fn<(message: string) => void>();

      const summaries = validSummaries(rows, listReport);

      expect(summaries.map((summary) => summary.slug)).toEqual(["first-one", "third-one"]);
      expect(validDetail(rows[1], detailReport)).toBeNull();
      for (const report of [listReport, detailReport]) {
        const message = expectOneReport(report);
        expect(message).toContain(slug);
      }
    },
  );
});
