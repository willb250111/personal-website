# Personal website

The portfolio site of William Brown, a Computer Science student at the University of Exeter.

> **Status: in progress.** The foundation is built: layout, page themes, the site menu, placeholder pages and a 404 page. The full pages are being added one spec at a time.

## Built with

- [Next.js](https://nextjs.org) (App Router), React and TypeScript
- Tailwind CSS
- Vitest and Testing Library for unit tests
- Playwright and axe for end-to-end and accessibility tests
- GitHub Actions for CI

## Running it locally

You need the Node.js version in [`.nvmrc`](.nvmrc).

```bash
npm ci
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Checks

| Command | What it does |
|---|---|
| `npm run lint` | Lints the code |
| `npm run typecheck` | Generates route types and runs the TypeScript compiler |
| `npm test` | Runs the unit tests |
| `npm run build` | Builds the site for production |
| `npm run test:e2e` | Runs the end-to-end tests |

The end-to-end tests need browsers the first time: `npx playwright install chromium webkit`.

CI runs all of these on every pull request to `development` or `main`.

## How the project is organised

- [`docs/site-map.md`](docs/site-map.md): the pages and the build order
- [`docs/specs/`](docs/specs): what each feature must do
- [`docs/design/`](docs/design): how each page looks and moves
- [`docs/decisions.md`](docs/decisions.md): the main technical decisions
- `src/`: the site's code
- `tests/`: unit and end-to-end tests
