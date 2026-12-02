"""Step 3 Part C: add the Next Generation codes from data/crosswalk.json to every record in
data/items.json and data/operational_items.json.

Adds four fields at the end of each record and leaves every original field untouched:
  standard_ngls             ngls_code of standard_original, or null
  secondary_standards_ngls  ngls_code of each secondary_standards_original entry, same order
                            (null where the crosswalk has none)
  needs_review              true when any of the record's codes has match_type "review"
                            (none left after the teacher's decisions of 2026-11-30)
  former_standard           true when the primary code (standard_original) has match_type
                            "former": 7.SP.1, 7.SP.2 or 6.SP.4, tested before 2023 and no longer
                            in Grade 7. standard_ngls is then null.

Excluded codes (the Grade 3 rows of the 2023 technical-report map) get null and do not set
needs_review. Safe to run again: it recomputes the four fields. Run it after
03_extract.py / 06_extract_operational.py and 09_crosswalk.py.

Run: python3 -I pipeline/10_apply_crosswalk.py
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILES = [os.path.join(ROOT, "data", "items.json"), os.path.join(ROOT, "data", "operational_items.json")]
NEW = ("standard_ngls", "secondary_standards_ngls", "needs_review", "former_standard")


def main():
    cw = {e["original_code"]: e for e in json.load(open(os.path.join(ROOT, "data", "crosswalk.json")))["entries"]}
    for path in FILES:
        recs = json.load(open(path))
        out = []
        for r in recs:
            base = {k: v for k, v in r.items() if k not in NEW}
            codes = [base["standard_original"]] + list(base["secondary_standards_original"] or [])
            base["standard_ngls"] = cw[base["standard_original"]]["ngls_code"]
            base["secondary_standards_ngls"] = [cw[c]["ngls_code"] for c in base["secondary_standards_original"] or []]
            base["needs_review"] = any(cw[c]["match_type"] == "review" for c in codes)
            base["former_standard"] = cw[base["standard_original"]]["match_type"] == "former"
            out.append(base)
        with open(path, "w") as f:
            json.dump(out, f, indent=1, ensure_ascii=False)
            f.write("\n")
        print(f"{os.path.relpath(path, ROOT)}: {len(out)} records, {sum(r['needs_review'] for r in out)} need review, "
              f"{sum(r['former_standard'] for r in out)} former standard")


if __name__ == "__main__":
    main()
