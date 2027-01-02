"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";

import type { ProjectSummary } from "@/server/projects/dto";

import { CARD_MS, EAGER_DISTANCE, GLOW_MS, TURN_MS } from "./constants";
import styles from "./carousel.module.css";
import { counterText, ProjectCard } from "./project-card";
import { Slide } from "./slide";
import { useCardDeal } from "./use-card-deal";
import { useCarousel } from "./use-carousel";
import { useDrag } from "./use-drag";
import { YearLine } from "./year-line";

const TIMING_VARIABLES = {
  "--turn-ms": `${TURN_MS}ms`,
  "--card-ms": `${CARD_MS}ms`,
  "--glow-ms": `${GLOW_MS}ms`,
} as CSSProperties;

function ringDistance(a: number, b: number, count: number): number {
  const distance = Math.abs(a - b);
  return Math.min(distance, count - distance);
}

export function Carousel({ projects }: { projects: ProjectSummary[] }) {
  const slug = useSearchParams().get("project");
  const [startIndex] = useState(() =>
    Math.max(
      projects.findIndex((project) => project.slug === slug),
      0,
    ),
  );
  const count = projects.length;
  const carousel = useCarousel(count, startIndex);
  const { shownIndex, litIndex, isOut, isBlurring } = useCardDeal(carousel);
  const trayRef = useRef<HTMLDivElement>(null);
  const drag = useDrag({ count, angle: carousel.angle, trayRef, turnBy: carousel.turnBy });
  const front = projects[carousel.index] ?? projects[0];
  const shown = projects[shownIndex] ?? front;

  // Keeps the address on the front project, so Back returns to it.
  useEffect(() => {
    window.history.replaceState(null, "", `?project=${front.slug}`);
  }, [front.slug]);

  function handleKeyDown(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    carousel.turnBy(count < 2 ? 0 : event.key === "ArrowLeft" ? -1 : 1);
  }

  return (
    <section
      className={styles.carousel}
      style={TIMING_VARIABLES}
      aria-roledescription="carousel"
      aria-label="Projects"
      data-carousel
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <div
        className={`${styles.stage} ${isBlurring ? styles.blurring : ""}`}
        onPointerDown={drag.onPointerDown}
      >
        <div className={styles.tilt}>
          <div className={styles.base} />
          <div className={styles.hub} />
          <div
            ref={trayRef}
            className={styles.tray}
            style={{ "--angle": `${carousel.angle}deg` } as CSSProperties}
            data-carousel-tray
          >
            {projects.map((project, position) => (
              <Slide
                key={project.slug}
                project={project}
                position={position}
                count={count}
                isFront={position === carousel.index}
                isLit={position === litIndex}
                isEager={ringDistance(position, startIndex, count) <= EAGER_DISTANCE}
                onSelect={() => {
                  if (!drag.wasDragged()) carousel.goTo(position);
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {count > 1 ? (
        <>
          <button
            type="button"
            className={`${styles.arrow} ${styles.previous}`}
            aria-label="Previous project"
            onClick={() => carousel.turnBy(-1)}
          >
            &#8249;
          </button>
          <button
            type="button"
            className={`${styles.arrow} ${styles.next}`}
            aria-label="Next project"
            onClick={() => carousel.turnBy(1)}
          >
            &#8250;
          </button>
        </>
      ) : null}

      <ProjectCard
        project={shown}
        position={projects.indexOf(shown)}
        counter={counterText(carousel.index, count)}
        isOut={isOut}
        isDealt={carousel.turn > 0}
      />
      <YearLine projects={projects} currentYear={front.year} onSelect={carousel.goTo} />
    </section>
  );
}
