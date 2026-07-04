# Project agent memory

This file is the project's committed home for project-intrinsic agent knowledge: build, test, release, architecture, and sharp-edge notes that should travel with the code.

## Architecture

- No build step, on purpose. `index.html` loads `assets/js/app.js` as a native ES module, which imports the other `assets/js/*.js` modules directly with relative paths. There is no bundler, transpiler or framework. Keep it that way unless the project genuinely outgrows it.
- `assets/js` is split by responsibility:
  - `filter.js`, `aggregate.js`, `validate.js` are pure logic (no DOM, no fetch). They are unit tested and are also imported directly by the release tests to validate served data.
  - `dataLoader.js` fetches `data/*.json`, validates it via `validate.js`, and joins projects to their council.
  - `render.js` is DOM-mapping glue (deliberately not unit tested; see Testing below).
  - `app.js` is the entry point that wires the above together and owns the current filter state.
- `data/councils.json` and `data/projects.json` are the entire dataset for this version. The schema is documented in `data/SCHEMA.md`. All seed data is fictional; see that file before adding "realistic" entries so the disclaimer stays accurate.
- `scripts/serve.js` is a dependency-free static file server used both for local development (`npm start`) and by the release tests (`tests/release/site.test.js`), which import `startServer` directly and hit it over real HTTP on an ephemeral port.

## Testing philosophy

- Unit test only functions with real logic (filtering, aggregation, schema validation) under `tests/unit`, using Node's built-in `node:test` runner. Do not add unit tests for `render.js` or `app.js`; they are mapping/wiring glue.
- Release tests under `tests/release` are black-box: they start the actual server and make real `fetch` requests against it, asserting on HTTP status, content-type and response bodies, not on internals. When adding a new element id that `app.js` depends on, add a matching assertion in `tests/release/site.test.js` so a future rename gets caught.
- Run both with `npm test` (`npm run test:unit` / `npm run test:release` individually). Note the npm scripts use an explicit glob (`tests/unit/*.test.js`), not the bare directory, because `node --test <dir>` did not reliably discover files at time of writing.

## Tooling

- ESLint uses flat config (`eslint.config.js`), split by `languageOptions.globals` between browser code (`assets/js`) and Node code (`scripts`, `tests`).
- Pre-commit hook (`.husky/pre-commit`) runs `lint-staged`, which runs `eslint --fix` on staged JS files. `npm install` registers the hook via the `prepare` script.
- `lint-staged` is pinned to the 16.x line, not the latest 17.x, because 17.x requires a newer Node patch version than was available in this environment; check `engines` before bumping.
- CI (`.github/workflows/ci.yml`) runs lint, unit tests and release tests on every PR and push to `main`. There is no deploy workflow yet; deployment to `spend.paulcodes.com` is future work per the README roadmap.

## Data

- Real council spending data has never been ingested into this project. Everything in `data/` is illustrative. If you are working on the real data ingestion pipeline described in the README roadmap, treat the current `data/*.json` files as a format reference only, not as content to preserve.
