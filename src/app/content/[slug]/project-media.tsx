import Image from "next/image";

import type { ProjectDetail } from "@/server/projects/dto";

import styles from "./project.module.css";

type MediaItem = ProjectDetail["media"][number];

export function ProjectMedia({ item }: { item: MediaItem }) {
  const { kind, src, alt, caption } = item;

  return (
    <figure>
      {kind === "video" ? (
        <video className={styles.video} src={src} aria-label={alt} controls preload="metadata" />
      ) : (
        <div className={styles.frame}>
          <Image src={src} alt={alt} fill sizes="(max-width: 767px) 90vw, 44rem" />
        </div>
      )}
      {caption?.trim() ? <figcaption className={styles.caption}>{caption}</figcaption> : null}
    </figure>
  );
}
