import Link from "next/link";

import type { ProjectSummary } from "@/server/projects/dto";

import { Cover } from "./cover";
import styles from "./card.module.css";

const CARD_IMAGE_SIZES = "(max-width: 767px) 80vw, 25vw";

type ProjectCardProps = {
  project: ProjectSummary;
  position: number;
  counter: string;
  isOut: boolean;
  isDealt: boolean;
};

const twoDigits = (value: number) => String(value).padStart(2, "0");

export function counterText(position: number, count: number): string {
  return `${twoDigits(position + 1)} / ${twoDigits(count)}`;
}

function CardDetails({ project, position }: { project: ProjectSummary; position: number }) {
  return (
    <>
      <div className={styles.head}>
        <h2>{project.title}</h2>
        <span className={styles.year}>{project.year}</span>
      </div>
      <p className={styles.summary}>{project.summary}</p>
      <ul className={styles.tags}>
        {project.tags.map((tag) => (
          <li key={tag}>{tag}</li>
        ))}
      </ul>
      <Cover
        project={project}
        position={position}
        sizes={CARD_IMAGE_SIZES}
        isEager
        className={styles.picture}
      />
      <div className={styles.actions}>
        <Link className={styles.view} href={`/content/${project.slug}`}>
          View Project <span aria-hidden="true">&rarr;</span>
        </Link>
        {project.githubUrl ? (
          <a className={styles.github} href={project.githubUrl}>
            GitHub
          </a>
        ) : null}
      </div>
    </>
  );
}

export function ProjectCard({ project, position, counter, isOut, isDealt }: ProjectCardProps) {
  const motion = isOut ? styles.out : isDealt ? styles.in : "";

  return (
    <div className={styles.wrap}>
      <article className={styles.card} aria-label="Selected project">
        <div className={styles.body}>
          {/* Outside the keyed block, so the live region survives each change. */}
          <p className={styles.count}>
            Project <span aria-live="polite">{counter}</span>
          </p>
          <div key={project.slug} className={motion}>
            <CardDetails project={project} position={position} />
          </div>
        </div>
      </article>
    </div>
  );
}
