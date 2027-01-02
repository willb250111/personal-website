// What the site should show, worked out from the fictional seed data.
import { seedProjects } from "../../../src/db/seed-data.ts";

export type SeedProject = (typeof seedProjects)[number];

function required<Value>(value: Value | undefined, what: string): Value {
  if (value === undefined) throw new Error(`The seed data has no ${what}`);
  return value;
}

// Published projects in the order the site must show them.
export const PUBLISHED: readonly SeedProject[] = seedProjects
  .filter((project) => project.status === "published")
  .toSorted((a, b) => a.sortOrder - b.sortOrder);

export const HIDDEN: SeedProject = required(
  seedProjects.find((project) => project.status === "hidden"),
  "hidden project",
);

export const YEARS: readonly number[] = [...new Set(PUBLISHED.map(({ year }) => year))].toSorted(
  (a, b) => a - b,
);

export function publishedAt(index: number): SeedProject {
  return required(PUBLISHED.at(index), `published project at position ${index}`);
}

export function firstOfYear(year: number): SeedProject {
  return required(
    PUBLISHED.find((project) => project.year === year),
    `published project from ${year}`,
  );
}

export const WITH_GITHUB: SeedProject = required(
  PUBLISHED.find((project) => project.githubUrl),
  "published project with a GitHub link",
);

export const WITHOUT_GITHUB: SeedProject = required(
  PUBLISHED.find((project) => !project.githubUrl),
  "published project without a GitHub link",
);

// Two media items, so a page that shows only the first one is caught.
export const WITH_MOST_MEDIA: SeedProject = required(
  PUBLISHED.find((project) => (project.media?.length ?? 0) > 1),
  "published project with more than one media item",
);

export function projectPath(project: SeedProject): string {
  return `/content/${project.slug}`;
}

// "01 / 14"
export function counterText(position: number): string {
  const twoDigits = (value: number) => String(value).padStart(2, "0");
  return `${twoDigits(position)} / ${twoDigits(PUBLISHED.length)}`;
}
