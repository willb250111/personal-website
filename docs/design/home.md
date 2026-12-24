# Build this page: Home (prism)

You are the frontend agent. Build `/` in our Next.js app so it matches this document,
`docs/mockups/home.png` and the tested prototype `docs/design/prototypes/home.html`.
Obey CLAUDE.md. Behaviour and acceptance criteria: `docs/specs/03-home.md`. If they disagree
with this file, stop and ask. The prototype is the source of truth for maths and numbers: port
it, do not reinvent it.

## 1. What it is
A pure black, single-screen room. A white beam enters from the left edge and strikes a small
glass prism, which splits it into five coloured beams. Each beam reaches one glass tile, and the
tile glows in that colour with a faint reflection below it. Visitors can drag the prism and the
tiles. When the prism moves, the white beam follows it and the coloured fan turns, so tiles go
dark and light up again. It must feel like handling real light: smooth, slightly heavy, precise.

## 2. Layers, back to front
1. `<canvas>` with all the light, fixed, full screen, ignores clicks, hidden from screen readers
2. Tiles: real `<Link>` elements, z 2
3. Name and rainbow rule, z 3, ignores clicks
4. Prism handle: an invisible 96px `<button>` over the drawn prism, z 4
5. The tile being dragged, z 5
6. Hint (bottom left) and "Reset layout" (bottom right), z 6

## 3. Tokens
- Background `#000`, text `#fff`, hint `#bbb`
- Font: Outfit, 300 for the name
- Tile colours: About `255 38 48`, Contact `255 138 0`, Review `240 215 0`,
  Content `24 220 104`, Ask Will `72 84 255`
- Rainbow rule: 2px, `min(290px, 50vw)`, `#ff2a2a #ff8a00 #ffe600 #1fe06a #2f7bff #7a2cff`

## 4. Layout (centres, as a share of screen width and height)
| Part | x | y | Size |
|---|---|---|---|
| White light source | 0 | 0.145 | |
| Prism | 0.156 | 0.262 | radius 42px |
| About | 0.476 | 0.338 | tile |
| Contact | 0.813 | 0.406 | tile |
| Review | 0.250 | 0.627 | tile |
| Content | 0.525 | 0.705 | tile |
| Ask Will | 0.821 | 0.752 | tile |

Tile width: 16.8% of the screen, between 180 and 290px. Height: width / 1.84. Corner radius 18px.
Name: `WILLIAM BROWN`, `clamp(1.25rem, 2.6vw, 2.6rem)`, spacing 0.42em, top padding 6.2vh.

## 5. Motion
| What | Trigger | From -> to | Duration | Easing | Delay |
|---|---|---|---|---|---|
| Name, letter by letter | load | 0.5em lower, 12px blur, invisible -> normal | 1s | `cubic-bezier(.16,1,.3,1)` | 45ms a letter |
| White beam | load | source -> prism | 700ms | smoothstep | 0 |
| Coloured fan | after beam | zero length -> full | 900ms | smoothstep | 700ms |
| Tile glow | beam contact | `--lit` 0 -> 1 | easing 0.12 per 60fps frame | | |
| Prism and tiles | drag | current -> pointer | easing 0.18 per 60fps frame | | |

## 6. Interaction
- **Fan:** each colour's resting angle points from the prism to its own tile. On every frame,
  `angle = restingAngle + (currentWhiteAngle - restingWhiteAngle) * 1.0`.
- **Keep red and orange apart:** About is aimed 0.30 of a tile height above centre, Contact 0.22 below.
- **Contact:** use `beamHit()` from the prototype unchanged. A tile lights only from its own colour,
  or while hovered or keyboard-focused. Beam half-angle: 2.6 degrees.
- **Beam drawing:** 14 overlapping wedges per colour, additive blending. Keep the `LAYERS` formula.
- **Drag:** starts after 5px. Less than that is a click and opens the page. A drag never does.
- **Limits:** tiles stay 16px inside the screen. The prism stays between 6% of the width and 60px from the right.
- **Keyboard:** Tab reaches the tiles and prism. Enter opens a tile. Arrow keys move the prism 24px.
- **Reset layout** restores every starting position.

## 7. States
Every tile's glow, border, fill and reflection is driven by one CSS variable, `--lit` (0 to 1).
Focus: 3px white outline, 5px away. Dragging: grabbing cursor.

## 8. Small screens, reduced motion, no JavaScript
- Under 768px, or touch only: no dragging. Tiles are 62% wide, 92px tall, 18px apart, on the right,
  starting 216px down. The prism sits at 17% across, 170px down. The fan swings 9 degrees each way every 7s.
- Reduced motion: every tile lit, no entrance, no swing.
- No JavaScript: the tiles are an ordinary list of links. Render them on the server.

## 9. Performance limits
One canvas, one animation loop. The loop stops when nothing is moving and when the browser tab is
hidden. Canvas resolution is capped at 2x. No libraries. No React state inside the loop: use refs.

## 10. Assets
None. Everything is drawn in code.

## 11. Fixed constants
Copy the constants block at the top of the prototype's script into `src/components/prism/constants.ts`.
Put `beamHit`, `smooth`, `clamp`, `wrap` and `ease` in `light.ts`, with unit tests.

## 12. Do not
- Use Three.js, WebGL or a drag library.
- Make tiles `div`s with click handlers.
- Light a tile from any other colour's beam.
- Re-render React on every frame.

## 13. Check before you finish
Screenshots at 1440x810, 1024x768 and 375x812, next to the mock-up. Then prove every criterion in the
spec with command output, including: prism dragged 160px right and 190px down leaves only Review lit
at 1440x810, and Reset lights all five again.
