import Image from "next/image";
import type { CSSProperties } from "react";

import type { ProjectSummary } from "@/server/projects/dto";

import { HUE_STEP } from "./constants";
import styles from "./carousel.module.css";

type CoverProps = {
  project: ProjectSummary;
  position: number;
  sizes: string;
  isEager?: boolean;
  className?: string;
};

// The drawn cover shows the title's first letter until a project has a picture.
export function Cover({ project, position, sizes, isEager, className }: CoverProps) {
  const style = { "--hue": (position * HUE_STEP) % 360 } as CSSProperties;

  return (
    <div className={`${styles.cover} ${className ?? ""}`} style={style}>
      {project.coverImage ? (
        <Image
          src={project.coverImage}
          alt={project.coverAlt?.trim() || project.title}
          fill
          sizes={sizes}
          loading={isEager ? "eager" : "lazy"}
          draggable={false}
        />
      ) : (
        <span aria-hidden="true">{project.title.charAt(0)}</span>
      )}
    </div>
  );
}
