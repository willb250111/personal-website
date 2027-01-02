# Feature: Projects (Content page)
Status: approved
Mock-up: docs/mockups/content.png
Design prompt: docs/design/content.md

## Goal and pages affected
Visitors spin a slide carousel of projects at /content and open one at
/content/[slug]. New projects need only a database entry, not new code.

## Out of scope
Live demos, search, comments, editing in the browser (spec 06).

## Behaviour
- The front slide glows green. The card beside it shows that project's details.
- Arrows, swipe, arrow keys and clicking a slide all turn the carousel.
- The year timeline jumps to the first project from that year.
- "View Project" opens the project page. The mock-up's second link, "Full Details",
  is replaced by a GitHub link, shown only when the project has one.
- Phones show one slide at a time with its card underneath.
- Built with CSS 3D transforms. No 3D library unless this proves impossible.

## Data model
Project: id, slug (unique), title, year, summary, problem, solution, lessons,
tags[], techUsed[], coverImage, coverAlt, media[], githubUrl (optional),
isGroupWork, status (hidden | published), sortOrder, createdAt, updatedAt

## API: request, response, errors
No public API. Pages read on the server and return only published projects.
Hidden or unknown slug: 404.

## Files each agent owns
- backend: src/db/, src/server/projects/
- frontend: src/app/content/, src/components/projects/
- tester: tests/projects/

## Acceptance criteria
- [ ] AC1: every published project appears in the carousel, in sortOrder
- [ ] AC2: the counter shows the real total, e.g. "01 / 15"
- [ ] AC3: arrows, swipe, keyboard and click each select the right project
- [ ] AC4: the project page shows problem, solution, media, tech and lessons
- [ ] AC5: a hidden project is a 404 and is absent from the carousel and page source
- [ ] AC6: no GitHub link shows when githubUrl is empty
- [ ] AC7: choosing a year moves to that year's first project
- [ ] AC8: every image has alt text
- [ ] AC9: with reduced motion on, slides change without spinning

## Decisions
- 3D: CSS 3D transforms only, no 3D library (see docs/decisions.md).
- Build a single-file carousel prototype first, for William to tune, then port it.
- Database: Postgres through Drizzle, with the `postgres` driver. Zod checks project data.
- Tests use a Postgres service container in CI and a Docker container locally,
  filled from fictional seed projects. No real project text goes in the repo.
- Images: plain placeholders until the tray images and project covers exist.
- Bad data (changed 2 January 2027 at William's request): a published project with faulty data
  still shows, in the carousel and on its own page, with whatever is usable. Faulty parts are
  repaired or dropped, never shown broken, and each repair is logged on the server:
  - blank title: made from the slug ("paper-boat-router" becomes "Paper Boat Router")
  - blank summary, problem, solution or lessons: "Details coming soon."
  - blank tags or tech entries: dropped
  - cover image without alt text: the plain placeholder cover is shown instead
  - media without a source or alt text: dropped
  - an image path that isn't a site path starting with "/" (cover or media): treated as missing
  - GitHub link that isn't https: no GitHub link
  Nothing is made up about what a project does. Only a project whose slug can't be used in an
  address is left out.

## Open questions
- Is the chest X-ray project separate from the osteoarthritis X-ray project?
- Which projects were group work? Get teammates' agreement before publishing.
- The dissertation is unmarked: keep it hidden. Check module rules for the rest.
- Do the X-ray dataset licences allow images to be shown publicly?
