import { cacheLife, cacheTag } from "next/cache";

import { getPublishedProject, listPublishedProjects } from "@/server/projects/queries";

// Cached so that project pages can be prerendered. Revalidate the "projects" tag after an edit.
export async function getProject(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("projects");

  return getPublishedProject(slug);
}

export async function getProjectSlugs() {
  "use cache";
  cacheLife("hours");
  cacheTag("projects");

  const projects = await listPublishedProjects();
  return projects.map(({ slug }) => slug);
}
