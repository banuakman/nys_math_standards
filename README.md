# NYS Math Question Bank

A tool that lets a math teacher pick a New York State math learning standard and
see the released state test questions that have been asked on it over the years,
with each question's details and a link to that year's test PDF on the NYSED
site. It currently covers the Grade 7 test only. This project is not affiliated
with or endorsed by the New York State Education Department (NYSED).

## Checks

Every pull request and every push to `main` runs the CI workflow
(`.github/workflows/ci.yml`). The job fails if any of these fail:

| Check | Script |
| --- | --- |
| `data/items.json` passes the step 2 validation (counts, ids, codes, p-values, schema) | `pipeline/validate.py` |
| `data/operational_items.json` parses, has the required fields and no duplicate ids, and every released question matches its map row by year, question number and standard (except the 15 known 2023 mismatches listed in `reports/02b-crosscheck.json`) | `pipeline/validate_operational.py` |
| Every JSON file in `data/` parses | `pipeline/check_json.py` |
| No name from the `NAME_BLOCKLIST` repository secret appears in any tracked file (skipped with a warning if the secret is not set) | `pipeline/check_blocklist.py` |

None of the checks need the PDFs in `data/raw/`.

To run the same checks locally from the repository root (Python 3.13):

```sh
python3 -m pip install -r requirements-ci.txt
python3 -I pipeline/validate.py
python3 -I pipeline/validate_operational.py
python3 -I pipeline/check_json.py
NAME_BLOCKLIST="name one, name two" python3 -I pipeline/check_blocklist.py
```

`validate.py` also rewrites `reports/02-validation.json`; it is unchanged when the
data has not changed.

## License

MIT, see `LICENSE`.
