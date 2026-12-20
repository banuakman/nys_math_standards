# NYS Math Question Bank

A tool that lets secondary education math teachers pick a New York State math
learning standard and see the released state test questions that have been asked
on it over the years, with each question's details and a link to that year's test
PDF on the NYSED site. It currently covers the Grade 7 test only. This project is
not affiliated with or endorsed by the New York State Education Department
(NYSED).

## Checks

Every pull request and every push to `main` runs the CI workflow
(`.github/workflows/ci.yml`). The job fails if any of these fail:

| Check | Script |
| --- | --- |
| `data/items.json` passes the step 2 validation (counts, ids, codes, p-values, schema) | `pipeline/validate.py` |
| `data/operational_items.json` parses, has the required fields and no duplicate ids, and every released question matches its map row by year, question number and standard (except the 15 known 2023 mismatches listed in `reports/02b-crosscheck.json`) | `pipeline/validate_operational.py` |
| Every standard code printed in the data has a crosswalk entry, every `ngls_code` (including each teacher decision's target) exists in `data/standards.json`, no "review" entry remains, "former" and "excluded" codes have no `ngls_code`, and each record's Next Generation fields and `former_standard` match the crosswalk | `pipeline/validate_crosswalk.py` |
| Every JSON file in `data/` parses | `pipeline/check_json.py` |

None of the checks need the PDFs in `data/raw/`.

To run the same checks locally from the repository root (Python 3.13):

```sh
python3 -m pip install -r requirements-ci.txt
python3 -I pipeline/validate.py
python3 -I pipeline/validate_operational.py
python3 -I pipeline/validate_crosswalk.py
python3 -I pipeline/check_json.py
```

`pipeline/10_apply_crosswalk.py` adds `standard_ngls`, `secondary_standards_ngls`,
`needs_review` and `former_standard` to both data files. Run it again after re-extracting either file
(`03_extract.py` or `06_extract_operational.py`) or rebuilding the crosswalk
(`08_standards.py`, then `09_crosswalk.py`); otherwise `validate_crosswalk.py` fails.

`validate.py` also rewrites `reports/02-validation.json`; it is unchanged when the
data has not changed.

## Design system

`design-system/` is an npm workspace (`@qb/design-system`) with the design
tokens, React components and their checks. Docs: `design-system/docs/`.
Requires Node.js 20.19 or later.

```sh
npm install                                # from the repository root
npm run storybook -w design-system         # opens http://localhost:6006
npm run check -w design-system             # every design-system check
```

The story tests need Chromium: run `npx playwright install chromium` once
inside `design-system/`, or set `QB_CHROMIUM_PATH` to the executable of a
Chromium you already have.

The CI job "Design system checks" runs the same checks on every pull
request, separately from the data checks.

## Web app

`web/` is the site: a Next.js app (npm workspace `@qb/web`) that builds to fully
static HTML in `web/out/`. It has no server code, database, API routes,
environment variables, login or analytics. Pages read data only through
`web/src/data`, which imports the JSON in `data/` at build time. Its UI comes
only from `@qb/design-system`. Requires Node.js 20.19 or later.

### Run it locally

```sh
npm install                  # from the repository root
npm run dev -w web           # opens http://localhost:3000
npm run build -w web         # the static site in web/out/
npx serve web/out            # look at the built site
npm run check -w web         # every web check, the same as CI
```

### Rebuild the data

The data is built by the Python pipeline (see Checks above). After any change
to `data/`:

1. Re-run the pipeline steps that changed, in order: `03_extract.py` /
   `06_extract_operational.py`, `08_standards.py`, `09_crosswalk.py`,
   `10_apply_crosswalk.py`, then the reports `07_operational_report.py` and
   `11_crosswalk_report.py` (all with `python3 -I pipeline/<script>`).
2. Run the four data checks.
3. Run `npm run stamp -w web` to record today's date and the data's hash in
   `web/data-stamp.json`. The site shows that date as "Data last updated".
   CI and the build fail if `data/` changed without a new stamp.
4. Commit `data/`, `reports/` and `web/data-stamp.json` together.

### Deploy to Vercel

1. In Vercel, choose **Add New… → Project** and import
   `banuakman/nys_math_standards` from GitHub.
2. Under **Root Directory**, click **Edit**, choose `web`, and click
   **Continue**. Vercel detects Next.js; leave the build and output settings
   at their defaults.
3. Leave **Environment Variables** empty (the site uses none).
4. Click **Deploy**. Every push to `main` then deploys again, and every pull
   request gets a preview URL.

The build reads `../data`, which works because Vercel's "Include files outside
the root directory in the Build Step" setting is on by default (Project
Settings → Build and Deployment → Root Directory). Leave it on.

### Go public

Everything is in `web/src/site.config.ts`:

1. Set `name` and `tagline`.
2. Set `baseUrl` to the site's address, such as `https://example.org` (no
   trailing slash). Canonical URLs, the sitemap, llms.txt and JSON-LD use it.
3. Set `indexable` to `true`. robots.txt then allows search and AI crawlers
   and lists the sitemap, and the noindex tags disappear. No other change is
   needed.

The CI job "Web checks" runs the stamp check, lint, type check, unit tests,
the production build (with its data and page checks) and the plain-HTML page
test on every pull request.

## License

MIT, see `LICENSE`.
