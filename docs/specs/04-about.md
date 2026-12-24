# Feature: About page
Status: draft
Mock-up: docs/mockups/about.png
Design prompt: docs/design/about.md

## Goal and pages affected
Visitors learn who William is at /about: introduction, education, hobbies,
and a mountain path of goals.

## Out of scope
Editing this page from /admin. Content lives in one file, src/content/about.ts.

## Sections, top to bottom
1. Introduction with a "Contact Me" button linking to /contact.
2. School and University circles.
3. Hobby strip: Skiing, Hiking, Lacrosse, Junction X (Helsinki).
   Arrows and the dots below select a panel.
4. Goals and Plans: a mountain path with a sign for each step.

## Goal steps
| Step | State |
|---|---|
| Study, BSc Computer Science, 2024-2027 | In progress (the mock-up ticks it too early) |
| Internship, Bipsync, date to confirm | Done |
| Hackathons, MatchGlance and Junction X, 2026 | Done |
| Graduate role, 2027+ | To do |
| Build products with real impact | To do |

## Data model
None. Typed content file.

## API: request, response, errors
None.

## Files each agent owns
- frontend: src/app/about/, src/components/about/, src/content/about.ts
- tester: tests/about/

## Acceptance criteria
- [ ] AC1: all four sections appear in order
- [ ] AC2: arrows, dots and keyboard all change the selected hobby
- [ ] AC3: steps show done, in progress or to do in words as well as an icon
- [ ] AC4: on phones the goal steps become a readable vertical list
- [ ] AC5: all words are real text, not part of an image
- [ ] AC6: Contact Me opens /contact
- [ ] AC7: changing the content file updates the page without other code changes

## Open questions
- Bipsync dates: April 2025 or Summer 2026? They must match the CV.
- Artwork: separate image files are needed for each hobby, the circles and the mountain.
