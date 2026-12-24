# Feature: Login and admin area
Status: draft

## Goal and pages affected
William, and nobody else, can sign in at /admin to manage projects.
Specs 07 to 09 add review approval and AI usage here.

## Out of scope
Other users, public sign-up, page design tools, AI helper (spec 10).

## Behaviour
- Sign in with GitHub through Better Auth. Only William's GitHub account ID is allowed.
- Add, edit, preview, hide, publish, reorder and delete projects.
- New projects start hidden.
- Deleting asks for confirmation.
- Uploads: PNG, JPEG or WebP, up to 5 MB.

## Data model
Better Auth's own tables. Projects table from spec 02.

## API: request, response, errors
Server actions: createProject, updateProject, reorderProjects, deleteProject, uploadImage.
Each one checks for admin first, then validates input with Zod.
Errors: not signed in, not allowed, invalid field (with a message), slug already used.

## Files each agent owns
- backend: src/server/auth/, src/server/projects/, src/db/, src/app/api/
- frontend: src/app/admin/, src/components/admin/
- tester: tests/admin/

## Acceptance criteria
- [ ] AC1: a signed-out visitor to any /admin page is sent to sign in
- [ ] AC2: a different GitHub account is refused
- [ ] AC3: calling each action directly without admin access fails and changes nothing
- [ ] AC4: a new project is hidden until published
- [ ] AC5: publishing or editing updates /content within a minute, with no redeploy
- [ ] AC6: invalid input shows which field is wrong and keeps what was typed
- [ ] AC7: other file types and files over 5 MB are refused on the server
- [ ] AC8: security-reviewer reports no unresolved high-severity issues

## Open questions
- Where should uploaded images be stored? Suggest Vercel Blob. Check cost and limits first.
