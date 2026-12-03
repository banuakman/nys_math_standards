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
inside `design-system/`.

The CI job "Design system checks" runs the same checks on every pull
request, separately from the data checks.

## License

MIT, see `LICENSE`.
