import Link from "next/link";
import { Suspense } from "react";

import { SiteMenu } from "@/components/menu/site-menu";
import { Carousel } from "@/components/projects/carousel";

import styles from "./content.module.css";
import { getCarouselProjects } from "./get-projects";

export default async function ContentPage() {
  const projects = await getCarouselProjects();

  return (
    <div data-theme="content" className={styles.page}>
      <SiteMenu current="Content" />
      <main className={styles.main}>
        <div className={styles.intro}>
          <h1>
            <span className={styles.eyebrow}>Content</span> Projects
          </h1>
          <p>A collection of my work across AI, algorithms, systems and product development.</p>
        </div>

        {projects.length === 0 ? (
          <p className={styles.empty}>Projects are on their way.</p>
        ) : (
          <>
            {/* Without JavaScript this list stays. The stylesheet hides it beside the carousel. */}
            <ul className={styles.list}>
              {projects.map(({ slug, title }) => (
                <li key={slug}>
                  <Link href={`/content/${slug}`}>{title}</Link>
                </li>
              ))}
            </ul>
            {/* The carousel reads ?project=, which is only known in the browser. */}
            <Suspense fallback={null}>
              <Carousel projects={projects} />
            </Suspense>
          </>
        )}
      </main>
    </div>
  );
}
