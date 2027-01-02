import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SiteMenu } from "@/components/menu/site-menu";

import { getProject, getProjectSlugs } from "./get-project";
import { ProjectMedia } from "./project-media";
import styles from "./project.module.css";

// An unlisted slug waits for its full static render, so notFound() runs before
// the response starts and the status is a real 404 rather than a streamed 200.
export const ensureStatic = "navigation";

// The build needs at least one slug. With no projects, this one renders the 404.
const NO_PROJECTS_SLUG = "__none__";

export async function generateStaticParams() {
  const slugs = await getProjectSlugs();
  return (slugs.length > 0 ? slugs : [NO_PROJECTS_SLUG]).map((slug) => ({ slug }));
}

export default async function ProjectPage({ params }: PageProps<"/content/[slug]">) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();

  const { title, year, tags, coverImage, coverAlt, techUsed, media, githubUrl } = project;

  return (
    <div data-theme="content" className={styles.page}>
      <SiteMenu current="Content" />
      <main className={styles.main}>
        <article className={styles.card}>
          <Link href="/content" className={styles.back}>
            Back to projects
          </Link>

          <header className={styles.header}>
            <h1>{title}</h1>
            <p className={styles.year}>{year}</p>
            {tags.length > 0 && (
              <ul className={styles.chips} aria-label="Tags">
                {tags.map((tag, index) => (
                  <li key={`${index}-${tag}`}>{tag}</li>
                ))}
              </ul>
            )}
            {githubUrl && (
              <a href={githubUrl} className={styles.github}>
                GitHub
              </a>
            )}
          </header>

          {coverImage && (
            <div className={styles.frame}>
              <Image
                src={coverImage}
                alt={coverAlt?.trim() || title}
                fill
                sizes="(max-width: 767px) 90vw, 44rem"
                loading="eager"
              />
            </div>
          )}

          <section className={styles.section}>
            <h2>Problem</h2>
            <p>{project.problem}</p>
          </section>
          <section className={styles.section}>
            <h2>Solution</h2>
            <p>{project.solution}</p>
          </section>
          {techUsed.length > 0 && (
            <section className={styles.section}>
              <h2>Tech used</h2>
              <ul className={styles.chips}>
                {techUsed.map((tech, index) => (
                  <li key={`${index}-${tech}`}>{tech}</li>
                ))}
              </ul>
            </section>
          )}
          <section className={styles.section}>
            <h2>Lessons</h2>
            <p>{project.lessons}</p>
          </section>
          {media.length > 0 && (
            <section className={styles.section}>
              <h2>Media</h2>
              <div className={styles.media}>
                {media.map((item, index) => (
                  <ProjectMedia key={`${index}-${item.src}`} item={item} />
                ))}
              </div>
            </section>
          )}
        </article>
      </main>
    </div>
  );
}
