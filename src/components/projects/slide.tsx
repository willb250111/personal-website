import type { CSSProperties } from "react";

import type { ProjectSummary } from "@/server/projects/dto";

import { Cover } from "./cover";
import styles from "./carousel.module.css";

const SLIDE_IMAGE_SIZES = "(max-width: 767px) 260px, 10vw";

type SlideProps = {
  project: ProjectSummary;
  position: number;
  count: number;
  isFront: boolean;
  isLit: boolean;
  isEager: boolean;
  onSelect: () => void;
};

export function Slide({
  project,
  position,
  count,
  isFront,
  isLit,
  isEager,
  onSelect,
}: SlideProps) {
  const style = { "--slot": `${(position * 360) / count}deg` } as CSSProperties;
  const classes = [styles.slide, isFront ? styles.front : "", isLit ? styles.lit : ""].join(" ");
  const cover = (
    <Cover project={project} position={position} sizes={SLIDE_IMAGE_SIZES} isEager={isEager} />
  );

  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={project.title}
      aria-current={isFront ? "true" : undefined}
      className={classes}
      style={style}
      onClick={onSelect}
    >
      <div className={styles.frame}>{cover}</div>
      {/* Repeats the picture for slides seen from behind. */}
      <div className={styles.back} aria-hidden="true">
        {cover}
      </div>
    </div>
  );
}
