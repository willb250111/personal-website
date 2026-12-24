# Feature: Contact page
Status: draft
Mock-up: docs/mockups/contact.png
Design prompt: docs/design/contact.md

## Goal and pages affected
Employers can reach William and download his master CV at /contact.

## Out of scope
Message form (decided: not needed). Custom CV generator (spec 08): until it is
built, leave that panel out instead of showing a button that does nothing.

## Behaviour
- Cards: LinkedIn, GitHub, Email. A Phone card is optional, see below.
- The mock-up's Website card is dropped, because visitors are already on the site.
- The email card copies the address and says "Copied".
- "Download Master CV" downloads a PDF.
- Paper plane, flower, dinosaur and hills are decoration, hidden from screen readers.

## Data model
None. Contact details live in src/content/contact.ts.

## API: request, response, errors
None. The public CV is a normal file in public/.

## Files each agent owns
- frontend: src/app/contact/, src/components/contact/, src/content/contact.ts
- tester: tests/contact/

## Acceptance criteria
- [ ] AC1: LinkedIn and GitHub cards open the correct profiles
- [ ] AC2: the email card copies the address and confirms it, on screen and to screen readers
- [ ] AC3: if copying is blocked, the address is still visible and selectable
- [ ] AC4: the master CV downloads as a PDF with a sensible file name
- [ ] AC5: the public CV contains no home address, and no phone number unless chosen
- [ ] AC6: no placeholder details from the mock-up remain
- [ ] AC7: cards stack neatly at 375px wide

## Open questions
- Public email and LinkedIn address. A university email may stop working after graduation.
- Show a phone number? Recommended: no, as public numbers attract spam.
- GitHub: github.com/willb250111 (the mock-up shows a different name).
