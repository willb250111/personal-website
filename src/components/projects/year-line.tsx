import type { ProjectSummary } from "@/server/projects/dto";

import styles from "./card.module.css";

type YearLineProps = {
  projects: ProjectSummary[];
  currentYear: number;
  onSelect: (index: number) => void;
};

export function YearLine({ projects, currentYear, onSelect }: YearLineProps) {
  const years = [...new Set(projects.map(({ year }) => year))].toSorted((a, b) => a - b);

  return (
    <nav className={styles.years} aria-label="Years">
      <span className={styles.label}>Project timeline</span>
      <ol>
        {years.map((year) => (
          <li key={year}>
            <button
              type="button"
              aria-current={year === currentYear ? "true" : undefined}
              onClick={() => onSelect(projects.findIndex((project) => project.year === year))}
            >
              <span>{year}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
