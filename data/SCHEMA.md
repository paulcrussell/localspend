# Data schema

This directory holds the data that the site renders.
It is deliberately plain, hand-editable JSON for this first version.
There is no database and no build-time data processing: `assets/js/dataLoader.js` fetches these
files directly in the browser at page load.

The shapes documented here are enforced at load time by `assets/js/validate.js`, which is unit
tested under `tests/unit/validate.test.js`.
If you edit these files by hand and break the schema, the site will show a visible error banner
instead of silently rendering broken cards.

## `councils.json`

A single object with a `councils` array. Each entry:

| Field     | Type   | Required | Notes |
|-----------|--------|----------|-------|
| `id`      | string | yes      | Stable slug, lowercase, hyphen-free in this dataset. Referenced by `projects.json`. |
| `name`    | string | yes      | Full official council name. |
| `nation`  | string | yes      | One of `England`, `Scotland`, `Wales`, `Northern Ireland`. |
| `region`  | string | yes      | Informal geographic region, for grouping/display only. |
| `type`    | string | yes      | Council type, e.g. `Metropolitan Borough`, `County Council`, `London Borough`. |
| `website` | string | yes      | Council's own website, used as an outbound link. |

## `projects.json`

A single object with a `projects` array. Each entry:

| Field                     | Type            | Required | Notes |
|---------------------------|-----------------|----------|-------|
| `id`                       | string          | yes | Stable slug, unique across the dataset. |
| `councilId`                | string          | yes | Must match an `id` in `councils.json`. |
| `name`                     | string          | yes | Short project title. |
| `description`               | string          | yes | One or two sentences, plain text. |
| `category`                  | string          | yes | Free-text tag used for filtering, e.g. `Transport`, `Housing`, `Education`. Kept as free text rather than an enum so new categories can be added without a code change. |
| `status`                    | string          | yes | One of `planned`, `in-progress`, `on-hold`, `complete`. |
| `budgetGbp`                 | number          | yes | Budgeted spend in whole pounds sterling. |
| `actualSpendGbp`            | number or null  | yes | Actual spend to date in whole pounds sterling. `null` when a project has not started spending yet (typically `status: "planned"`). |
| `startDate`                 | string          | yes | ISO 8601 date (`YYYY-MM-DD`). |
| `estimatedCompletionDate`   | string or null  | yes | ISO 8601 date, or `null` if unknown (e.g. a project that is currently `on-hold`). |
| `sourceUrl`                 | string or null  | yes | Link to the council's own reporting for this project. `null` in this seed dataset because the figures are illustrative, not sourced. |
| `lastUpdated`               | string          | yes | ISO 8601 date this record was last edited. |

All monetary figures are assumed to be GBP; there is no separate currency field because this is a
UK-only site.

## This is example data, not real council spending

Every record in `councils.json` and `projects.json` is illustrative.
Council names are real, but the projects, statuses, dates and spend figures attached to them are
invented to make the grid look and behave like a populated site.
Do not cite these figures as real council spending.

Wiring in a real data source (council transparency reports, spending over GBP 500 open data, etc.)
is future work; see the Roadmap section of the top-level README.
Because `dataLoader.js` only depends on these two JSON files having the shape described above, a
future scraper or ETL job can regenerate them on a schedule without any change to the front end.
