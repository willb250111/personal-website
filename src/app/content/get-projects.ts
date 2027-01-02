import { cacheLife, cacheTag } from "next/cache";

import { listPublishedProjects } from "@/server/projects/queries";

// Cached so that /content can be prerendered. Revalidate the "projects" tag after an edit.
export async function getCarouselProjects() {
  "use cache";
  cacheLife("hours");
  cacheTag("projects");

  return listPublishedProjects();
}
