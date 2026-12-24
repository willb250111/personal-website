import { notFound } from "next/navigation";

import { PageShell } from "@/components/page-shell";

import { PROJECTS } from "./constants";

// An unlisted slug waits for its full static render, so notFound() runs before
// the response starts and the status is a real 404 rather than a streamed 200.
export const ensureStatic = "navigation";

export function generateStaticParams() {
  return PROJECTS.map(({ slug }) => ({ slug }));
}

export default async function ProjectPage({ params }: PageProps<"/content/[slug]">) {
  const { slug } = await params;
  const project = PROJECTS.find((item) => item.slug === slug);
  if (!project) notFound();

  return <PageShell theme="content" heading={project.title} current="Content" />;
}
