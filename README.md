# localspend

An open-source catalogue of local council projects and spending across the UK, council by council.

## Author

Paul Russell

## License

MIT.
See [LICENSE](LICENSE) for the full text.

## System Requirements

- Node.js 20 or later (Node 22 is used in CI).
- npm (bundled with Node).
- A modern browser with support for ES modules, `fetch` and CSS custom properties.
- No database, no external services and no environment variables are required for this version.
The site is a static set of HTML, CSS, JS and JSON files.

## Contact

paul.cr@gmail.com

## Introduction

Local councils in the UK control large budgets and run hundreds of projects at any given time, from housing retrofits to flood defences to new bus corridors.
That spending is usually published, if at all, as scattered PDFs and spreadsheets on individual council websites, in whatever format each council happens to use.
There is no single place to browse and compare what is being built and spent, council by council.

localspend aims to be that place: a lightweight, searchable catalogue of council projects, their status, and their budgeted versus actual spend, built as a plain, fast, dependency-light website in the spirit of [grid.iamkate.com](https://grid.iamkate.com/).

This first version ships with a small set of realistic-looking but entirely fictional example projects, so the grid, search and filters can be reviewed and built on.
Real data ingestion from council transparency reports is deliberately out of scope for this version; see the Roadmap below.

## Features and Roadmap

### Features in this version

- A single-page grid of council projects: name, description, category/tag, status, and budgeted/actual spend.
- Search across project name, description, category and council name.
- Filter by council, category and status, all combinable.
- A running summary of the currently visible projects: count, total budgeted spend and total actual spend.
- Light and dark themes that follow the operating system's `prefers-color-scheme` setting, with no manual toggle needed.
- A documented, hand-editable JSON data schema under `data/`, seeded with 8 councils and 10 example projects (see `data/SCHEMA.md`).
- No build step: plain HTML, CSS and vanilla JS ES modules, served as-is.

### Roadmap

- **Real data ingestion.** Replace the seed JSON with a pipeline that pulls from council transparency reports and open spending data (e.g. spending over GBP 500 disclosures), on a recurring schedule. `assets/js/dataLoader.js` only depends on the two JSON files having the shape documented in `data/SCHEMA.md`, so this can be built independently of the front end.
- **More councils.** Expand from the current 8 example councils towards full UK coverage.
- **Per-council and per-project pages.** Currently everything lives on one grid page; deep links to a single project or council would help sharing and citation.
- **Historical spend tracking.** Track how a project's budget and actual spend change over time, not just the current snapshot.
- **Deployment.** This version has no deployment or DNS configuration. The site is intended to be deployed at `spend.paulcodes.com`, but that is future work.

## How to Install

```bash
git clone https://github.com/paulcrussell/localspend.git
cd localspend
npm install
```

No environment variables are required.
`npm install` also registers the pre-commit lint hook (see Contribution Guidelines).

## How to Use

Start the local static server:

```bash
npm start
```

This serves the site at `http://127.0.0.1:4173` (override the port with `PORT=<port> npm start` or `npm start -- <port>`).
Open that URL in a browser, then:

- Type in the search box to match against project name, description, category or council name.
- Use the council, category and status dropdowns to narrow the grid further; all filters combine.
- The summary strip above the grid updates to reflect only the currently visible projects.

To edit the example data, edit `data/councils.json` and `data/projects.json` directly; see `data/SCHEMA.md` for the field reference.
The page will show an error banner instead of a broken grid if the edited JSON fails validation.

### Running the tests

```bash
npm run test:unit      # pure logic: filtering, aggregation, schema validation
npm run test:release   # black-box: starts the static server and checks it over HTTP
npm test               # both
```

### Linting

```bash
npm run lint
npm run lint:fix
```

## Contribution Guidelines

- Work on a feature or fix branch (`feature/...` or `fix/...`), not directly on `main`.
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/) (e.g. `feat: add project detail page`).
- Only add unit tests for functions with real logic (filtering, aggregation, validation), not for simple mapping or rendering glue; add release tests when changing what gets served or how.
- `npm install` registers a pre-commit hook (via husky and lint-staged) that runs ESLint on staged JS files.
Fix all lint errors and warnings before committing; do not bypass the hook.
- Pull requests run lint, unit tests and release tests in CI; all three must pass before merging.
- Do not add real council spending data in this version; that is intentionally out of scope until the data ingestion pipeline described in the Roadmap exists.
