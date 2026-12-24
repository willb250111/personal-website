# Build this page: Contact (paper desk)

You are the frontend agent. Build `/contact` to match this document and `docs/mockups/contact.png`.
Obey CLAUDE.md. Behaviour and acceptance criteria: `docs/specs/05-contact.md`. If they disagree, stop and ask.
**There is no prototype yet.** Values marked TUNE are starting points: prototype, adjust, then write the
final numbers back here.

## 1. What it is
A bright white sheet of squared paper with bold black type. Origami sits on it: a flower, a paper plane
trailing a dashed line, and a small dinosaur standing on wireframe hills. The hills ripple gently away
from the pointer. It must feel crisp, clever and quick to use: contact details come first, play second.

## 2. Layers, back to front
1. Paper `#f8f7f5` with a 48px grid in `#e9e7e3`
2. Wireframe hills on a canvas, bottom 20% of the page, ignores clicks
3. Origami images
4. Dashed flight path (SVG)
5. Words, CV panel and contact cards
6. Site menu

## 3. Tokens
- Ink `#0a0a0a`, paper `#f8f7f5`, card border `#8b8b8b` 1px, radius 14px
- Font: one bold modern sans. Heading `clamp(4rem, 10vw, 9rem)`, weight 700 (TUNE)

## 4. Layout and words
- `[ GET IN TOUCH ]`, then `Contact`
- "Download Master CV" button beside a picture of the CV
- Cards in one row: LinkedIn, GitHub, Email. Two per row under 900px, one under 480px
- Leave out the custom CV form until spec 08 is built

## 5. Motion (TUNE)
| What | Trigger | From -> to | Duration | Easing |
|---|---|---|---|---|
| Heading, letter by letter | load | slides from the left out of a mask, 16px blur -> sharp | 900ms, 60ms apart | `cubic-bezier(.05,.9,.1,1)` |
| Flight path | load | drawn from the heading to the plane | 1400ms | ease-in-out |
| Paper plane | with the path | travels along it, then hovers 6px up and down | 1400ms, then 5s loop | |
| Contact card | hover or focus | lifts 4px, arrow moves 4px up and right | 200ms | ease-out |
| Email card | click | icon becomes a tick, label becomes "Copied" | shown for 2s | |

## 6. Interaction
- **Hills:** a grid of points 28px apart (TUNE). Height is two slow sine waves. Points within 180px of the
  pointer rise up to 26px, using `lift = 26 * (1 - distance / 180)^2`, easing 0.1 per 60fps frame.
- **Dinosaur:** clicking it makes it hop 18px. It is a bonus: nothing depends on finding it.
- **Email:** copies the address. If the browser blocks copying, select the text instead.

## 7. States
Focus: 3px black outline, 4px away. Copy confirmation is announced to screen readers.

## 8. Small screens, reduced motion, no JavaScript
- Under 768px: flower and plane shrink by half, hills are still, dinosaur stays.
- Reduced motion: path already drawn, plane parked, hills still.
- No JavaScript: every link, the email address and the CV download still work.

## 9. Performance limits
One canvas. Its loop runs only while the hills are on screen and the browser tab is visible. No libraries.

## 10. Assets needed
flower.webp, plane.webp, dinosaur.webp (transparent), cv-preview.webp, the CV as a PDF

## 12. Do not
- Copy the mock-up's phone number, email, LinkedIn, GitHub or website. They are placeholders.
- Build a message form.

## 13. Check before you finish
Screenshots at 1440, 768 and 375 wide. Prove every criterion in the spec.
