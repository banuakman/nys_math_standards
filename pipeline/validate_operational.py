"""Validate data/operational_items.json and its cross-check against data/items.json.

Checks:
  1. data/operational_items.json parses and is a list of records.
  2. Every record has the required fields.
  3. No duplicate ids.
  4. Every released question (2016-2025) matches its operational map row by year,
     question number and standard. The known mismatches listed in
     reports/02b-crosscheck.json (all 2023, printed that way in NYSED's PDF) are
     allowed. Any other mismatch fails, and so does a listed mismatch that no longer
     occurs, so the exception list cannot go stale.

2013-2015 released questions have no question numbers (decision 6) and 2026 has no
operational map yet, so those years are skipped and reported. Needs no PDFs.

Usage: python3 -I pipeline/validate_operational.py
"""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OPS = os.path.join(ROOT, "data", "operational_items.json")
ITEMS = os.path.join(ROOT, "data", "items.json")
CROSSCHECK = os.path.join(ROOT, "reports", "02b-crosscheck.json")

REQUIRED = ["id", "course", "exam_type", "grade", "year", "session_printed", "question_number",
            "question_type", "question_type_printed", "points", "standard_original",
            "secondary_standards_original", "cluster", "subscore", "map_matches_test",
            "source_table", "source_pdf_url", "source_page", "notes"]
NO_QNUM_YEARS = {2013, 2014, 2015}


def main():
    checks = {}

    def check(name, failures):
        checks[name] = failures

    # 1. parses
    try:
        ops = json.load(open(OPS, encoding="utf-8"))
    except (OSError, ValueError) as e:
        print(f"FAIL data/operational_items.json does not parse: {e}")
        sys.exit(1)
    if not isinstance(ops, list) or not all(isinstance(r, dict) for r in ops):
        print("FAIL data/operational_items.json is not a list of records")
        sys.exit(1)
    check("operational_items.json parses as a list of records", [])

    # 2. required fields
    fails = []
    for i, r in enumerate(ops):
        missing = [f for f in REQUIRED if f not in r]
        if missing:
            fails.append(f"{r.get('id', f'row {i}')}: missing {', '.join(missing)}")
        for f in ("id", "year", "standard_original", "source_pdf_url", "source_page"):
            if f in r and r[f] in (None, ""):
                fails.append(f"{r.get('id', f'row {i}')}: {f} is empty")
    check("Every record has the required fields", fails)

    # 3. duplicate ids
    seen, dups = set(), []
    for r in ops:
        if r.get("id") in seen:
            dups.append(f"duplicate id {r.get('id')}")
        seen.add(r.get("id"))
    check("No duplicate ids", dups)

    # 4. released questions match their map rows
    items = json.load(open(ITEMS, encoding="utf-8"))
    known = {m["id"]: m for m in json.load(open(CROSSCHECK, encoding="utf-8"))["mismatches"]}
    op_years = {r["year"] for r in ops}
    by_q = {(r["year"], r["question_number"]): r for r in ops}
    found, unexpected, checked, skipped = set(), [], 0, []
    for it in items:
        y = it["year"]
        if y in NO_QNUM_YEARS or y not in op_years:
            skipped.append(y)
            continue
        checked += 1
        op = by_q.get((y, it["question_number"]))
        if op is None:
            problem = f"no map row for {y} question {it['question_number']}"
        elif op["standard_original"] != it["standard_original"]:
            problem = (f"standard {it['standard_original']} vs map {op['standard_original']} "
                       f"(map page {op['source_page']})")
        else:
            continue
        if it["id"] in known:
            found.add(it["id"])
        else:
            unexpected.append(f"{it['id']}: {problem}")
    stale = [f"{i}: listed in reports/02b-crosscheck.json but now matches its map row"
             for i in sorted(set(known) - found)]
    check(f"Released questions match their map rows by year, question number and standard "
          f"({checked} checked, {len(found)} known mismatches allowed)", unexpected + stale)

    passed = all(not f for f in checks.values())
    for name, fails in checks.items():
        print(("PASS " if not fails else "FAIL ") + name)
        for f in fails[:30]:
            print("     - " + f)
        if len(fails) > 30:
            print(f"     ... and {len(fails) - 30} more")
    years = sorted(set(skipped))
    print(f"Skipped years (no question numbers or no map): {years} ({len(skipped)} released questions)")
    print(f"{len(ops)} operational rows; {'all checks passed' if passed else 'some checks failed'}")
    sys.exit(0 if passed else 1)


if __name__ == "__main__":
    main()
