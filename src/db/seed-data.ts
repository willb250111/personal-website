// Fictional projects for local development and tests. Never add real project text.
import type { NewProject } from "./schema.ts";

const PLACEHOLDER_IMAGE = "/projects/placeholder-cover.svg";

type SeedInput = Pick<
  NewProject,
  "slug" | "title" | "year" | "sortOrder" | "summary" | "problem" | "solution" | "lessons"
> & {
  tags: string[];
  techUsed: string[];
  mediaCount?: 1 | 2;
  hasCover?: boolean;
  hasGithub?: boolean;
  isGroupWork?: boolean;
  status?: NewProject["status"];
};

function seedProject(input: SeedInput): NewProject {
  const { mediaCount = 1, hasCover = true, hasGithub = true, ...fields } = input;

  return {
    ...fields,
    isGroupWork: input.isGroupWork ?? false,
    status: input.status ?? "published",
    coverImage: hasCover ? PLACEHOLDER_IMAGE : null,
    coverAlt: hasCover ? `Placeholder cover for ${input.title}` : null,
    githubUrl: hasGithub ? `https://github.com/example/${input.slug}` : null,
    media: Array.from({ length: mediaCount }, (_, position) => ({
      kind: "image" as const,
      src: PLACEHOLDER_IMAGE,
      alt: `Placeholder screenshot ${position + 1} of ${input.title}`,
    })),
  };
}

export const seedProjects: readonly NewProject[] = [
  seedProject({
    slug: "tide-table-planner", title: "Tide Table Planner", year: 2022, sortOrder: 7,
    summary: "Plans imaginary beach walks around made-up tides.",
    problem: "Fictional walkers kept getting wet socks.",
    solution: "A calendar that highlights the dry hours.",
    lessons: "Time zones deserve respect.",
    tags: ["planning"], techUsed: ["TypeScript"], mediaCount: 2,
  }),
  seedProject({
    slug: "teapot-queue", title: "Teapot Queue", year: 2022, sortOrder: 12,
    summary: "Decides whose turn it is to make pretend tea.",
    problem: "The invented office argued about the kettle.",
    solution: "A fair rotating queue with gentle reminders.",
    lessons: "Fairness needs a clear rule.",
    tags: ["systems"], techUsed: ["Go"], hasGithub: false,
  }),
  seedProject({
    slug: "lantern-maze-solver", title: "Lantern Maze Solver", year: 2022, sortOrder: 3,
    summary: "Finds a way out of randomly drawn mazes.",
    problem: "Paper explorers kept walking in circles.",
    solution: "A search that remembers where it has been.",
    lessons: "Draw the search to debug it.",
    tags: ["algorithms"], techUsed: ["Python"],
  }),
  seedProject({
    slug: "moss-garden-monitor", title: "Moss Garden Monitor", year: 2023, sortOrder: 15,
    summary: "Watches over a garden that does not exist.",
    problem: "Imaginary moss dried out unnoticed.",
    solution: "A dashboard of simulated damp readings.",
    lessons: "Fake sensors still need error handling.",
    tags: ["systems", "data"], techUsed: ["Rust"], mediaCount: 2,
  }),
  seedProject({
    slug: "paper-boat-router", title: "Paper Boat Router", year: 2023, sortOrder: 1,
    summary: "Routes paper boats along invented canals.",
    problem: "Boats met head-on in narrow channels.",
    solution: "A shortest path with one-way rules.",
    lessons: "Constraints change the best route.",
    tags: ["algorithms"], techUsed: ["Java"], isGroupWork: true,
  }),
  seedProject({
    slug: "button-sorter", title: "Button Sorter", year: 2023, sortOrder: 9,
    summary: "Sorts drawings of buttons by shape and colour.",
    problem: "The pretend button tin was a muddle.",
    solution: "A small classifier trained on generated shapes.",
    lessons: "Check the labels before the model.",
    tags: ["AI"], techUsed: ["Python"], hasCover: false,
  }),
  seedProject({
    slug: "cloud-shape-journal", title: "Cloud Shape Journal", year: 2024, sortOrder: 5,
    summary: "A diary for clouds that look like things.",
    problem: "Good cloud sightings were forgotten.",
    solution: "Quick entries with a searchable list.",
    lessons: "Fewer fields mean more entries.",
    tags: ["product"], techUsed: ["React"], mediaCount: 2,
  }),
  seedProject({
    slug: "clockwork-pantry", title: "Clockwork Pantry", year: 2024, sortOrder: 14,
    summary: "Tracks the shelves of a make-believe pantry.",
    problem: "Jars of nothing kept running out.",
    solution: "Stock counts with low-level warnings.",
    lessons: "Model quantities and units together.",
    tags: ["systems"], techUsed: ["Postgres"], hasGithub: false,
  }),
  seedProject({
    slug: "kite-wind-gauge", title: "Kite Wind Gauge", year: 2024, sortOrder: 10,
    summary: "Says whether a pretend day suits kite flying.",
    problem: "Kites stayed on the ground in calm weather.",
    solution: "A score built from generated wind data.",
    lessons: "Explain the score, not just the number.",
    tags: ["data"], techUsed: ["TypeScript"],
  }),
  seedProject({
    slug: "puzzle-box-timer", title: "Puzzle Box Timer", year: 2025, sortOrder: 2,
    summary: "Times attempts at imaginary puzzle boxes.",
    problem: "Nobody could agree on the record.",
    solution: "A shared timer with a history of attempts.",
    lessons: "Store the raw times.",
    tags: ["product"], techUsed: ["Swift"], mediaCount: 2,
  }),
  seedProject({
    slug: "story-dice-engine", title: "Story Dice Engine", year: 2025, sortOrder: 11,
    summary: "Rolls prompts for very short invented stories.",
    problem: "Blank pages stalled the fictional writers.",
    solution: "Weighted random prompts with rerolls.",
    lessons: "Seeded randomness makes testing easy.",
    tags: ["AI", "product"], techUsed: ["Node.js"], isGroupWork: true,
  }),
  seedProject({
    slug: "hidden-project", title: "Hidden Project", year: 2025, sortOrder: 6,
    summary: "This summary must never appear on the site.",
    problem: "A draft that should stay out of sight.",
    solution: "Its status is hidden.",
    lessons: "Test what visitors cannot see.",
    tags: ["draft"], techUsed: ["None"], status: "hidden",
  }),
  seedProject({
    slug: "star-atlas-doodler", title: "Star Atlas Doodler", year: 2026, sortOrder: 13,
    summary: "Draws constellations for a sky that is not ours.",
    problem: "Hand-drawn star maps overlapped.",
    solution: "A layout step that spaces out the labels.",
    lessons: "Small layout rules go a long way.",
    tags: ["algorithms"], techUsed: ["SVG"], hasCover: false,
  }),
  seedProject({
    slug: "snail-race-simulator", title: "Snail Race Simulator", year: 2026, sortOrder: 4,
    summary: "Runs slow and entirely fictional races.",
    problem: "Real snails would not follow the track.",
    solution: "A step-by-step simulation with replays.",
    lessons: "Determinism makes replays simple.",
    tags: ["systems"], techUsed: ["C++"], hasGithub: false,
  }),
  seedProject({
    slug: "origami-step-viewer", title: "Origami Step Viewer", year: 2026, sortOrder: 8,
    summary: "Steps through folds for invented paper animals.",
    problem: "Flat instructions hid which way to fold.",
    solution: "One step per screen with clear arrows.",
    lessons: "Test instructions on a first-time folder.",
    tags: ["product"], techUsed: ["React", "CSS"], mediaCount: 2,
  }),
];
