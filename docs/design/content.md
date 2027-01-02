# Build this page: Content (slide carousel)

You are the frontend agent. Build `/content` to match this document and `docs/mockups/content.png`.
Obey CLAUDE.md. Behaviour and acceptance criteria: `docs/specs/02-projects.md`. If they disagree, stop and ask.
**Prototype:** `docs/design/prototypes/content.html`. Port it. William kept its default values
(2 January 2027), so every number below is final; the Tune panel is prototype-only and is not ported.

## 1. What it is
A sunlit cream and sage-green studio. A round slide-projector tray sits in the middle, loaded with
project slides standing on edge. The front slide glows green, as if lit from behind. Turning the tray
brings another project to the front, and the card on the right deals itself to match. A year line runs
along the foot. It must feel mechanical and satisfying: weight, a small overshoot, then a click into place.

## 2. Layers, back to front
1. Background gradient and soft diagonal window light
2. Tray base (image)
3. Slides at the back, then the tray's inner ring, then slides at the front
4. Tray front rim (image), ignores clicks
5. Heading, arrows, detail card, year line
6. Site menu

## 3. Tokens (final)
- Background `#f1e6d0` to `#a9ae97`, ink `#2f3326`, green `#4a6240`, slide frame `#eee6d8`, glow `#7dff6a`
- Fonts: a serif for headings and project titles, a plain sans for labels and tags

## 4. Layout at 1440 wide (final)
- Heading block: left 4%, top 14%. Words: `CONTENT`, `Projects`,
  `A collection of my work across AI, algorithms, systems and product development.`
- Tray centre: 39% across, 57% down. Tray width: 47% of the screen.
- Detail card: right 6%, 28% wide, turned -9 degrees around its vertical axis, two blank cards behind it
- Arrows: 48px circles, either side of the tray, level with its centre
- Ring radius: 40% of the tray width. Slide width: 15% of the tray width, aspect 1 : 1.08.
- Slides across the tray show their cover too (the back face repeats it, dimmed to 80%).
- Year line: 7% from the bottom

## 5. Motion (final)
| What | Trigger | From -> to | Duration | Easing |
|---|---|---|---|---|
| Tray turn | arrow, key, swipe, slide click | current -> chosen slide, shortest way round | 700ms | `cubic-bezier(.34,1.3,.64,1)` |
| Motion blur | turning 3+ slides | 0 -> 4px -> 0 | same | |
| Front glow | slide arrives | 0 -> 1 | 300ms | ease-out |
| Card change | halfway through the turn | old slides 24px right and fades, new rises from the stack | 350ms | `cubic-bezier(.16,1,.3,1)` |
| Hovered slide | hover | lifts 14px | 250ms | ease-out |

## 6. Interaction
- Slide angle: `i * 360 / count + trayAngle`. Position: CSS `rotateY(angle) translateZ(radius)`
  inside a parent with `perspective: 1400px` and `rotateX(-24deg)`.
- `trayAngle` keeps counting past 360 so the tray never spins backwards the long way.
- Dragging turns the tray 0.35 degrees per pixel, then it settles on the nearest slide.
  A drag of 60px or more always moves at least one slide. Movement under 5px is a click.
- Turning again mid-turn redirects smoothly. Clicks are never ignored or queued.
- Choosing a year goes to that year's first project. The year marker follows the front slide.
- The front project's slug is kept in the address (`?project=slug`), so Back returns to it.

## 7. States
No projects: tray hidden, "Projects are on their way." One project: arrows hidden.
Missing image: title on a dark slide.

## 8. Small screens, reduced motion, no JavaScript
- Under 768px: no tray. One slide at a time, swipe to change, card underneath.
- Reduced motion: slides cross-fade with no turning.
- No JavaScript: a plain list of project links, rendered on the server.

## 9. Performance limits
Animate `transform` and `opacity` only. Load the front five images first and the rest lazily.
No 3D library.

## 10. Assets needed
Until these exist, draw the tray and covers in CSS as the prototype does (spec 02 Decisions).
| File | Use |
|---|---|
| tray-back.webp, tray-front.webp | the tray in two pieces, transparent, so slides sit between them |
| one 4:3 cover image per project | slides and card |

## 11. Test contract (roles and names the tests rely on)
Build these exactly, so tests and screen readers find the same things.

**`/content`**
- Carousel: `<section aria-roledescription="carousel" aria-label="Projects">`.
- Each slide: `role="group"`, `aria-roledescription="slide"`, `aria-label` = project title.
  The front slide has `aria-current="true"`; no other slide does. Clicking a slide selects it.
- Arrows: buttons named "Previous project" and "Next project". Hidden when there is one project.
- Keyboard: ArrowLeft / ArrowRight select the previous / next project while focus is inside the carousel.
- Swipe / drag: a pointer drag of at least 60px to the left selects the next project, to the right the previous.
- Counter: text `NN / TT` (two digits each, e.g. `01 / 14`), inside an element with `aria-live="polite"`.
- Detail card: `<article aria-label="Selected project">` with the title as an `h2`,
  a link "View Project" to `/content/<slug>`, and a link "GitHub" only when the project has one.
- Year line: `<nav aria-label="Years">` with one button per year, named by the year (e.g. "2024").
  The button for the front project's year has `aria-current="true"`.
- The address keeps `?project=<slug>` for the front project. Opening `/content?project=<slug>` starts there.
- Tray: the element that turns has `data-carousel-tray`. With reduced motion its transform is always `none`.
- Under 768px: only the front slide is visible; the detail card sits below it.
- No JavaScript: inside `<main>`, a server-rendered `<ul>` of links, one per published project, in order.
- The carousel holds something focusable (a slide or the tray), so arrow keys can work from inside it.
- Under 768px, slides other than the front one are `display: none` or `visibility: hidden`, not just transparent.
- Every `<img>` has non-empty alt (AC8). Draw purely decorative art, like the tray, as CSS backgrounds.

**`/content/<slug>`**
- `h1` = project title. Each `h2` starts its own `<section>`: "Problem", "Solution", "Tech used" and "Lessons",
  plus "Media", holding the project's media, each image with its alt text.
- A link "GitHub" only when the project has one. A link "Back to projects" to `/content`.

## 12. Do not
- Use the whole mock-up as a background image.
- Hide the card's words inside an image.

## 13. Check before you finish
Screenshots with 1, 5 and 15 projects at 1440 and 375 wide. Prove every criterion in the spec.
