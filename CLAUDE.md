@AGENTS.md

# Personal website
Dynamic portfolio site for William Brown: projects, reviews, custom CVs and an AI chat.

## Stack
- Installed: Next.js App Router, TypeScript, Tailwind, Vitest, Playwright,
  Postgres, Drizzle and Zod
- Planned: Better Auth (spec 06), Claude API (spec 08)
- Hosting: Vercel

Move a tool to Installed once it is added. Don't install one before its spec.

## Commands
- Dev: npm run dev
- Lint: npm run lint
- Typecheck: npm run typecheck
- Build: npm run build (needs the database: /content is prerendered from it)
- Unit tests: npm test
- Unit tests, watch mode: npm run test:watch
- E2E tests (builds first): npm run test:e2e
- Local database: npm run db:up (Docker), then npm run db:migrate and npm run db:seed
- New migration after a schema change: npm run db:generate
- Local env: copy .env.example to .env.local

## Where things are
- docs/site-map.md: pages, menu and build order
- docs/specs/: what each feature must do, with acceptance criteria
- docs/design/: how each page looks and moves, with tested prototypes
- docs/mockups/: pictures for reference only, never used on the site

## Workflow
- Never commit to main or development. Create a feature branch from development.
- Read the feature's spec before writing code. Build only specs marked approved.
- For a page, read its docs/design/ file too. Port its prototype if it has one.
- Edit only the files the spec gives you.
- The lead never edits src/app, src/components, src/styles or src/content. Use the frontend agent.
- If the spec is unclear or wrong, or two documents disagree, stop and ask.
- Ask before adding a dependency.
- Every bug fix needs a test that failed before the fix.
- When reporting work as done, show each criterion with the command output that proves it.

## Security
- Validate all user input on the server.
- Check for admin inside every admin page, action and API route.
- Never read or commit .env files. Never put a secret in a NEXT_PUBLIC_ variable.
- This repo is public. Never commit personal details, private CV facts or unmarked coursework.

## Code
- Use Server Components by default. Add "use client" only for interactivity.
- Change the database only through Drizzle migrations.