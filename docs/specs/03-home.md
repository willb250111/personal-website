# Feature: Home page with prism
Status: draft
Mock-up: docs/mockups/home.png
Design prompt: docs/design/home.md
Tested prototype: docs/design/prototypes/home.html

## Goal and pages affected
A dark page at / where visitors move a glass prism. White light follows it,
splits into colours and lights up the cards that link to each page.

## Out of scope
Realistic light physics, sound, phone tilt, saving card positions.

## Behaviour
- Cards: About red, Contact orange, Review yellow, Content green, Ask Will blue-violet.
- Dragging the prism moves it. The white beam always runs from the left edge to it.
- The coloured beams fan out from the prism and turn as it moves.
- A card brightens when its own colour touches it, or while hovered or focused, and dims after.
- "Reset layout" puts everything back.
- Cards can be dragged. Moving under 5px counts as a click, more counts as a drag.
- Clicking a card always opens its page, lit or not.
- Phones: the light sweeps by itself and cards are stacked. Tapping opens a page.
- Reduced motion: a still picture of the light, with all cards lit.
- Draw the light on one 2D canvas behind real HTML links. No 3D library.

## Data model
None.

## API: request, response, errors
None.

## Files each agent owns
- frontend: src/app/page.tsx, src/components/prism/
- tester: tests/home/

## Acceptance criteria
- [ ] AC1: dragging the prism moves the white beam and the coloured beams with it
- [ ] AC2: a card lights only while its own colour overlaps it, or it is hovered or focused
- [ ] AC3: clicking each of the five cards opens the right page
- [ ] AC4: dragging a card moves it and does not open its page
- [ ] AC5: the prism and cards cannot be dragged off the screen
- [ ] AC6: Tab reaches every card, Enter opens it, and arrow keys move the prism
- [ ] AC7: cards work as normal links if the canvas or JavaScript fails
- [ ] AC8: on a 375px screen the light moves by itself and all cards can be tapped
- [ ] AC9: reduced motion shows the still version
- [ ] AC10: the animation stops when the browser tab is hidden
- [ ] AC11: Reset layout restores the starting positions, with all five cards lit
- [ ] AC12: Lighthouse mobile performance is 90 or above on the deployed page

## Open questions
- None. Test the beam-and-card overlap maths with unit tests first.
