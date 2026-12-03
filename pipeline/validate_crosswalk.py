"""Step 3: check data/standards.json, data/crosswalk.json and the Next Generation fields that
pipeline/10_apply_crosswalk.py adds to data/items.json and data/operational_items.json.

Checks:
  1. Every standard code printed in either data file (primary or secondary) has exactly one
     crosswalk entry, and every crosswalk entry is a code printed in the data.
  2. Every ngls_code in the crosswalk, and every parent_code in standards.json, exists in
     standards.json.
  3. No "former" or "excluded" entry has an ngls_code; every "same", "direct" and
     "teacher_decision" entry has one. "same" is only for NGLS codes; "direct" maps to the Next
     Generation code with the same number; "teacher_decision" and "former" are CCSS codes with a
     decision_date; "former" and "excluded" entries carry a reason.
  4. No "review" entries remain (the teacher decided all twelve on 2026-11-30), and every
     "teacher_decision" target exists in standards.json.
  5. Every record's standard_ngls, secondary_standards_ngls, needs_review and former_standard equal
     what the crosswalk gives for its codes.
  6. standards.json: unique codes, every Grade 7 standard has the required fields, and every
     short_description is one sentence of at most 20 words.

Needs no PDFs. Exits 1 if any check fails.
Usage: python3 -I pipeline/validate_crosswalk.py
"""
import json
import os
import re
import sys
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MATCH_TYPES = {"same", "direct", "teacher_decision", "former", "excluded"}


def load(name):
    return json.load(open(os.path.join(ROOT, "data", name), encoding="utf-8"))


def main():
    standards = load("standards.json")["standards"]
    cw_entries = load("crosswalk.json")["entries"]
    data = {"items.json": load("items.json"), "operational_items.json": load("operational_items.json")}
    std = {s["code"]: s for s in standards}
    results = []

    def check(name, fails):
        results.append((name, fails))

    # 1. coverage
    printed = Counter()
    for recs in data.values():
        for r in recs:
            for c in [r["standard_original"]] + list(r["secondary_standards_original"] or []):
                printed[c] += 1
    entry_count = Counter(e["original_code"] for e in cw_entries)
    fails = [f"{c}: no crosswalk entry ({n} uses)" for c, n in printed.items() if c not in entry_count]
    fails += [f"{c}: {n} crosswalk entries" for c, n in entry_count.items() if n > 1]
    fails += [f"{c}: crosswalk entry for a code not printed in the data" for c in entry_count if c not in printed]
    check(f"Every printed code ({len(printed)}) has exactly one crosswalk entry", fails)
    cw = {e["original_code"]: e for e in cw_entries}

    # 2. codes exist
    fails = [f"{e['original_code']}: ngls_code {e['ngls_code']} not in standards.json"
             for e in cw_entries if e["ngls_code"] is not None and e["ngls_code"] not in std]
    fails += [f"{s['code']}: parent_code {s['parent_code']} not in standards.json"
              for s in standards if s["parent_code"] is not None and s["parent_code"] not in std]
    check("Every ngls_code and parent_code exists in standards.json", fails)

    # 3. match types
    fails = []
    for e in cw_entries:
        c, m = e["original_code"], e["match_type"]
        if m not in MATCH_TYPES:
            fails.append(f"{c}: match_type {m!r}")
        elif m in ("former", "excluded"):
            if e["ngls_code"] is not None:
                fails.append(f"{c}: {m} entry has ngls_code {e['ngls_code']}")
            if not e["reason"]:
                fails.append(f"{c}: {m} entry has no reason")
        else:
            if e["ngls_code"] is None:
                fails.append(f"{c}: {m} entry has no ngls_code")
            if m == "same" and (e["framework"] != "NGLS" or e["ngls_code"] != e["short_code"]):
                fails.append(f"{c}: 'same' must be an NGLS code mapped to its own short form")
            if m == "direct" and (e["framework"] != "CCSS" or e["ngls_code"] != "NY-" + e["short_code"]):
                fails.append(f"{c}: 'direct' must map a CCSS code to the NGLS code with the same number")
        if m in ("teacher_decision", "former"):
            if e["framework"] != "CCSS" or not e.get("decision_date"):
                fails.append(f"{c}: {m} must be a CCSS code with a decision_date")
        elif e.get("decision_date") is not None:
            fails.append(f"{c}: decision_date set on a {m} entry")
        if e["framework"] not in ("CCSS", "NGLS"):
            fails.append(f"{c}: framework {e['framework']!r}")
    check("Match types are known and consistent; former and excluded entries have no ngls_code", fails)

    # 4. teacher decisions complete
    fails = [f"{e['original_code']}: still 'review' ({e['reason']})" for e in cw_entries if e["match_type"] == "review"]
    fails += [f"{e['original_code']}: teacher_decision target {e['ngls_code']} not in standards.json"
              for e in cw_entries if e["match_type"] == "teacher_decision" and e["ngls_code"] not in std]
    check("No review entries remain; every teacher_decision target exists in standards.json", fails)

    # 5. records agree with the crosswalk
    fails = []
    for name, recs in data.items():
        for r in recs:
            if not all(k in r for k in ("standard_ngls", "secondary_standards_ngls", "needs_review", "former_standard")):
                fails.append(f"{name} {r['id']}: Next Generation fields missing (run pipeline/10_apply_crosswalk.py)")
                continue
            secs = list(r["secondary_standards_original"] or [])
            if any(c not in cw for c in [r["standard_original"]] + secs):
                fails.append(f"{name} {r['id']}: a code has no crosswalk entry")
                continue
            want = (cw[r["standard_original"]]["ngls_code"], [cw[c]["ngls_code"] for c in secs],
                    any(cw[c]["match_type"] == "review" for c in [r["standard_original"]] + secs),
                    cw[r["standard_original"]]["match_type"] == "former")
            got = (r["standard_ngls"], r["secondary_standards_ngls"], r["needs_review"], r["former_standard"])
            if got != want:
                fails.append(f"{name} {r['id']}: {got} but the crosswalk gives {want}")
    check("Every record's standard_ngls, secondary_standards_ngls, needs_review and former_standard match the crosswalk", fails)

    # 6. standards.json shape
    fails = [f"{c}: duplicate code" for c, n in Counter(s["code"] for s in standards).items() if n > 1]
    for s in standards:
        for f in ("code", "grade", "domain_code", "domain_name", "cluster_heading", "description",
                  "short_description", "source_page"):
            if s.get(f) in (None, ""):
                fails.append(f"{s.get('code')}: {f} is empty")
        if not re.fullmatch(r"NY-[678]\.[A-Z]+\.\d+[a-z]?", s.get("code") or ""):
            fails.append(f"{s.get('code')}: code pattern")
        sd = s.get("short_description") or ""
        if len(sd.split()) > 20 or not sd.endswith(".") or sd.count(". ") > 0:
            fails.append(f"{s['code']}: short_description is not one sentence of at most 20 words")
    if not any(s["grade"] == 7 for s in standards):
        fails.append("no Grade 7 standards")
    check("standards.json codes are unique and complete; short descriptions are one sentence, at most 20 words", fails)

    # 7. former_standards: exactly the crosswalk's "former" short codes, each with a one-sentence summary
    former_std = load("standards.json").get("former_standards") or []
    fails = []
    want = sorted({e["short_code"] for e in cw_entries if e["match_type"] == "former"})
    got = sorted(s.get("code") for s in former_std)
    if got != want:
        fails.append(f"former_standards codes {got} but the crosswalk's former codes are {want}")
    for s in former_std:
        for f in ("code", "framework", "grade", "domain_code", "domain_name", "short_description"):
            if s.get(f) in (None, ""):
                fails.append(f"{s.get('code')}: {f} is empty")
        sd = s.get("short_description") or ""
        if len(sd.split()) > 20 or not sd.endswith(".") or sd.count(". ") > 0:
            fails.append(f"{s.get('code')}: short_description is not one sentence of at most 20 words")
    check("standards.json former_standards match the crosswalk's former codes; each has a one-sentence summary", fails)

    bad = False
    for name, fails in results:
        print(("PASS " if not fails else "FAIL ") + name)
        for f in fails[:50]:
            print("   ", f)
        bad |= bool(fails)
    counts = Counter(e["match_type"] for e in cw_entries)
    print(f"{len(cw_entries)} crosswalk entries {dict(sorted(counts.items()))}; "
          f"{len(standards)} standards; " + ("FAILED" if bad else "all checks passed"))
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
