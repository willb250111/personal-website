# Feature: AI project helper
Status: draft (future, do not build yet)

## Goal and pages affected
In /admin, William gives rough notes, a GitHub link or screenshots, and an AI
drafts a project entry for him to preview and publish.

## Out of scope
AI changing the site's code or publishing anything by itself.

## Data model
Uses Project (spec 02) and AiUsage (spec 08).

## API: request, response, errors
draftProject: notes, githubUrl (optional), images (optional). Admin only.
Returns a filled-in but unsaved project form. Errors: not allowed, budget reached.

## Files each agent owns
To decide when this is approved.

## Acceptance criteria
- [ ] AC1: a draft fills in the normal project form and stays hidden
- [ ] AC2: nothing is saved or published until William chooses to
- [ ] AC3: the draft marks anything it was unsure about
- [ ] AC4: it stops at the shared monthly budget

## Open questions
- Should it also suggest page layouts? If so, offer a few fixed layouts to choose from.
