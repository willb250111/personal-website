import { describe, expect, test, vi } from "vitest";

import type { Project } from "@/db/schema";
import {
  toProjectDetail,
  toProjectSummary,
  validDetail,
  validSummaries,
} from "@/server/projects/dto";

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
    coverImage: "/projects/placeholder-cover.svg",
    coverAlt: "Placeholder cover",
    media: [{ kind: "image", src: "/projects/placeholder-cover.svg", alt: "Placeholder shot" }],
    githubUrl: null,
    isGroupWork: false,
    status: "published",
    sortOrder: 1,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    updatedAt: new Date("2026-01-02T00:00:00Z"),
    ...overrides,
  };
}

function blankMediaAltRow(slug: string): Project {
  return projectRow(slug, {
    media: [{ kind: "image", src: "/projects/placeholder-cover.svg", alt: "  " }],
  });
}

function reportedMessages(report: ReturnType<typeof vi.fn>): string[] {
  return report.mock.calls.map(([error]) => {
    expect(error).toBeInstanceOf(Error);
    return (error as Error).message;
  });
}

describe("validSummaries", () => {
  test("Bad data: all valid rows give every summary in order and report nothing", () => {
    const rows = [projectRow("first-one"), projectRow("second-one"), projectRow("third-one")];
    const report = vi.fn();

    const summaries = validSummaries(rows, report);

    expect(summaries).toEqual(rows.map((row) => toProjectSummary(row)));
    expect(report).not.toHaveBeenCalled();
  });

  test("Bad data: one bad row is left out, the others keep their order, and it is reported once", () => {
    const rows = [projectRow("first-one"), blankMediaAltRow("broken-one"), projectRow("third-one")];
    const report = vi.fn();

    const summaries = validSummaries(rows, report);

    expect(summaries.map((summary) => summary.slug)).toEqual(["first-one", "third-one"]);
    expect(report).toHaveBeenCalledTimes(1);
    expect(reportedMessages(report)[0]).toContain("broken-one");
  });

  test("Bad data: several bad rows are each reported once", () => {
    const rows = [
      blankMediaAltRow("broken-one"),
      projectRow("good-one"),
      blankMediaAltRow("broken-two"),
    ];
    const report = vi.fn();

    const summaries = validSummaries(rows, report);

    expect(summaries.map((summary) => summary.slug)).toEqual(["good-one"]);
    expect(report).toHaveBeenCalledTimes(2);
    const messages = reportedMessages(report);
    expect(messages[0]).toContain("broken-one");
    expect(messages[1]).toContain("broken-two");
  });

  test("Bad data: when every row is bad the list is empty", () => {
    const rows = [blankMediaAltRow("broken-one"), blankMediaAltRow("broken-two")];
    const report = vi.fn();

    expect(validSummaries(rows, report)).toEqual([]);
    expect(report).toHaveBeenCalledTimes(2);
  });
});

describe("validDetail", () => {
  test("Bad data: a valid row gives its detail and reports nothing", () => {
    const row = projectRow("good-one");
    const report = vi.fn();

    const detail = validDetail(row, report);

    expect(detail).toEqual(toProjectDetail(row));
    expect(report).not.toHaveBeenCalled();
  });

  test("Bad data: a blank cover alt gives null and one report naming the slug", () => {
    const row = projectRow("broken-one", { coverAlt: "  " });
    const report = vi.fn();

    const detail = validDetail(row, report);

    expect(detail).toBeNull();
    expect(report).toHaveBeenCalledTimes(1);
    expect(reportedMessages(report)[0]).toContain("broken-one");
  });

  test("Bad data: the reported error does not contain the row's text fields", () => {
    const row = projectRow("broken-one", { coverAlt: "" });
    const report = vi.fn();

    validDetail(row, report);

    expect(report).toHaveBeenCalledTimes(1);
    const [message] = reportedMessages(report);
    for (const text of [row.title, row.summary, row.problem, row.solution, row.lessons]) {
      expect(message).not.toContain(text);
    }
  });
});
