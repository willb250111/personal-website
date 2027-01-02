// @vitest-environment node
import { describe, expect, test } from "vitest";

import type { NewProject } from "@/db/schema";
import { seedProjects } from "@/db/seed-data";
import { getPublishedProject, listPublishedProjects } from "@/server/projects/queries";

// Integration tests: the database holds exactly the fictional seed projects.
const HIDDEN_SLUG = "hidden-project";

const publishedSeeds = seedProjects
  .filter((project) => project.status === "published")
  .sort((a, b) => a.sortOrder - b.sortOrder);

function expectedSummary(seed: NewProject) {
  return {
    slug: seed.slug,
    title: seed.title,
    year: seed.year,
    summary: seed.summary,
    tags: seed.tags,
    techUsed: seed.techUsed,
    coverImage: seed.coverImage,
    coverAlt: seed.coverAlt,
    githubUrl: seed.githubUrl,
    isGroupWork: seed.isGroupWork,
  };
}

function expectedDetail(seed: NewProject) {
  return {
    ...expectedSummary(seed),
    problem: seed.problem,
    solution: seed.solution,
    lessons: seed.lessons,
    media: seed.media,
  };
}

function findSeed(description: string, matches: (seed: NewProject) => boolean): NewProject {
  const seed = publishedSeeds.find(matches);
  if (!seed) {
    throw new Error(`The seed data has no published project ${description}.`);
  }
  return seed;
}

describe("listPublishedProjects", () => {
  test("AC1: listPublishedProjects returns every published project in sortOrder", async () => {
    const projects = await listPublishedProjects();

    expect(projects.map((project) => project.slug)).toEqual(publishedSeeds.map((s) => s.slug));
  });

  test("AC1: listPublishedProjects returns only the public summary of each project", async () => {
    const projects = await listPublishedProjects();

    expect(projects).toStrictEqual(publishedSeeds.map(expectedSummary));
  });

  test("AC2: listPublishedProjects gives a count equal to the published seed projects", async () => {
    const projects = await listPublishedProjects();

    expect(publishedSeeds).toHaveLength(14);
    expect(projects).toHaveLength(publishedSeeds.length);
  });

  test("AC5: listPublishedProjects leaves out the hidden project", async () => {
    const hidden = seedProjects.find((project) => project.slug === HIDDEN_SLUG);
    expect(hidden?.status).toBe("hidden");

    const projects = await listPublishedProjects();

    expect(projects.map((project) => project.slug)).not.toContain(HIDDEN_SLUG);
    expect(JSON.stringify(projects)).not.toContain(hidden?.summary);
  });
});

describe("getPublishedProject", () => {
  test("AC4: getPublishedProject returns problem, solution, media, tech and lessons", async () => {
    const seed = findSeed("with two media items", (s) => s.media?.length === 2);

    const project = await getPublishedProject(seed.slug);

    expect(project).toStrictEqual(expectedDetail(seed));
  });

  test("AC5: getPublishedProject returns null for the hidden slug", async () => {
    await expect(getPublishedProject(HIDDEN_SLUG)).resolves.toBeNull();
  });

  test.each(["no-such-project", "a".repeat(100)])(
    "AC5: getPublishedProject returns null for the unknown slug %s",
    async (slug) => {
      await expect(getPublishedProject(slug)).resolves.toBeNull();
    },
  );

  test.each([
    "",
    "UPPER",
    "Teapot-Queue",
    "../etc",
    "a b",
    "-teapot",
    "teapot-",
    "teapot--queue",
    "teapot-queue\n",
    "teapot\u0000queue",
    "a".repeat(101),
  ])("AC5: getPublishedProject returns null, without error, for the invalid slug %j", async (slug) => {
    await expect(getPublishedProject(slug)).resolves.toBeNull();
  });

  test("AC6: getPublishedProject keeps a missing GitHub link as null", async () => {
    const seed = findSeed("without a GitHub link", (s) => s.githubUrl === null);

    const project = await getPublishedProject(seed.slug);

    expect(project?.slug).toBe(seed.slug);
    expect(project?.githubUrl).toBeNull();
  });

  test("AC8: getPublishedProject returns alt text for every image", async () => {
    const projects = await Promise.all(publishedSeeds.map((s) => getPublishedProject(s.slug)));

    for (const project of projects) {
      expect(project).not.toBeNull();
      for (const item of project?.media ?? []) {
        expect(item.alt.trim()).not.toBe("");
      }
      if (project?.coverImage) {
        expect(project.coverAlt?.trim()).toBeTruthy();
      }
    }
  });
});
