# Feature: Foundation
Status: approved

## Goal and pages affected
A shared layout, menu, page themes, tests and automatic checks that every
later feature builds on. Affects all pages.

## Out of scope
Real page content, database, login.

## Design rules
- Each page has its own theme (colours, fonts, background), set in one theme file.
- The menu order, spacing and behaviour are identical on every page.
- Home shows only the name and menu button. Other pages show the full menu.
- Small screens use the menu button on every page.
- Text contrast meets WCAG AA in every theme.
- Animations stop or simplify when the visitor's device asks for reduced motion.

## Data model
None.

## API: request, response, errors
None. Unknown addresses show a friendly 404 page.

## Files each agent owns
- lead: package.json, config files, .github/workflows/, tests/
- frontend: src/app/, src/components/, src/styles/

The lead writes the tests for this spec, from the acceptance criteria, before the
frontend agent builds. A tester agent takes over tests/ from spec 02.

## Acceptance criteria
- [ ] AC1: every page in site-map.md except /admin opens with a placeholder heading
- [ ] AC2: the menu has the six agreed links, in order, and marks the current page
- [ ] AC3: the menu opens, closes and works using only a keyboard
- [ ] AC4: nothing overflows sideways at 375px, 768px and 1440px wide
- [ ] AC5: an unknown address shows the 404 page
- [ ] AC6: GitHub Actions runs lint, typecheck, tests and build on each pull request
- [ ] AC7: a failing test makes the pull request check fail (prove it once)

## Decisions
- Fonts: Outfit (Home), Lora (Content and About), Inter (Contact and everything else)
