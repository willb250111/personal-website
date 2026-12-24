# Build this page: About (pixel-art climb)

You are the frontend agent. Build `/about` to match this document and `docs/mockups/about.png`.
Obey CLAUDE.md. Behaviour and acceptance criteria: `docs/specs/04-about.md`. If they disagree, stop and ask.
**There is no prototype yet.** Values marked TUNE are starting points: prototype, adjust, then write the
final numbers back here.

## 1. What it is
A warm orange dusk in pixel art, read from top to bottom. First a short introduction and two round
badges, then a curved cinema strip of hobbies, then a mountain at sunset with a stone path. As the
visitor scrolls, lanterns light one by one up the path and each goal sign appears. It must feel like
the start of an adventure game: cosy, optimistic, unhurried.

## 2. Layers in the mountain section, back to front
1. Sky gradient and sun
2. Far clouds
3. Far mountains
4. Main mountain and path
5. Lanterns, then goal signs
6. Near clouds, which cross the foot of the section

## 3. Tokens (sampled by eye from the mock-up, TUNE)
- Sky `#8e3a22` at the top to `#f59a62` to `#ffc48c`, cream text `#fff1dc`, brown ink `#4a2415`,
  sign `#ffdcae`, sign edge `#7a3d20`, lantern glow `#ffb03a`
- Fonts: a serif for headings, the same serif in italic for introductions, a script for the name only

## 4. Layout (TUNE)
- Content width 1100px, side margins 5%
- Badges: 235px circles, 5px cream ring
- Hobby strip: 88% wide, four panels, curved top and bottom edge
- Goal signs climb from lower left to upper right, one per lantern

## 5. Motion (TUNE)
| What | Trigger | From -> to | Duration or range |
|---|---|---|---|
| Heading words | enter view | 0.35em lower, invisible -> normal | 600ms, 110ms apart |
| Far clouds | scroll | drift 40px | whole section |
| Far mountains | scroll | drift 60px | whole section |
| Near clouds | scroll | drift 140px | whole section |
| Lantern n of 5 | scroll passes n/6 of the section | dark -> glowing | 500ms |
| Goal sign n | its lantern lights | 12px lower, invisible -> normal | 400ms |
| Selected hobby | arrow, dot, click | panel brightens and grows 4% | 350ms |

## 6. Interaction
- Lanterns stay lit when scrolling back up. Nothing disappears once shown.
- Hovering one hobby panel dims the other three to 45%.
- Scrolling is never taken over, slowed or locked.
- If the visitor arrives part-way down, everything above is already lit.

## 7. States
Goal steps show Done, In progress or To do in words, with a matching icon.

## 8. Small screens, reduced motion, no JavaScript
- Under 768px: hobbies become a swipeable row. Goals become a vertical list beside a straight path.
- Reduced motion or no JavaScript: all lanterns lit, all signs visible, no drifting.

## 9. Performance limits
Scroll effects change `transform` and `opacity` only. Use CSS scroll-driven animation where supported,
otherwise one IntersectionObserver. Pixel art uses `image-rendering: pixelated`. Under 800 KB of images in total.

## 10. Assets needed, each a separate file with no words in it
sky, sun, clouds-far, mountains-far, mountain-path, clouds-near, lantern-off, lantern-on,
school badge, university badge, skiing, hiking, lacrosse, hackathon

## 12. Do not
- Use the mock-up itself as a background. Every word must be real text.
- Tick "Study": it is in progress until 2027.
- Use the Junction logo or a university crest without checking their rules.

## 13. Check before you finish
Screenshots at the top, middle and bottom at 1440 and 375 wide. Prove every criterion in the spec.
