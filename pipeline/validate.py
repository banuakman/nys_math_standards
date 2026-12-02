"""Step 2: validate data/items.json against the step 1 audit and the CLAUDE.md rules.

Writes reports/02-validation.json (read by pipeline/04_report.py) and exits 1 if any
check fails. Each check lists every failing record with its cause.

Usage: python3 -I pipeline/validate.py
"""
import importlib.util, json, os, re, sys
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ITEMS = os.path.join(ROOT, "data", "items.json")
AUDIT = os.path.join(ROOT, "reports", "01-audit-data.json")
OUT = os.path.join(ROOT, "reports", "02-validation.json")

# Decision 14: 2013-2015 records come from the released PDFs, so their counts are the
# released-question counts (2014 corrected from 36 to 37), not the 58-row item maps.
FAMILY_A_COUNTS = {2013: 15, 2014: 37, 2015: 34}

DOMAINS = r"(?:RP|NS|EE|G|SP)"
PATTERNS = {
    # 2016-2022 maps
    "CCSS_full": re.compile(r"^CCSS\.Math\.Content\.[678]\." + DOMAINS + r"\.[A-D]\.\d{1,2}[a-d]?$"),
    # 2013-2014 released PDFs ("Measured CCLS: 7.NS.1d")
    "CCSS_short_dots": re.compile(r"^[678]\." + DOMAINS + r"\.\d{1,2}[a-d]?$"),
    # 2015 released PDF ("Primary CCLS: 7.NS,1,d")
    "CCSS_short_commas": re.compile(r"^[678]\." + DOMAINS + r",\d{1,2}(?:,[a-d])?$"),
    # 2023-2026 maps
    "NGLS": re.compile(r"^NGLS\.Math\.Content\.NY-[678]\." + DOMAINS + r"\.\d{1,2}[a-d]?$"),
}
ALLOWED = {"CCSS": ("CCSS_full", "CCSS_short_dots", "CCSS_short_commas"), "NGLS": ("NGLS",)}

FIELDS = ["id", "course", "exam_type", "grade", "year", "administration", "session", "question_number",
          "item_id", "question_type", "answer_key", "points", "standard_original", "standard_framework",
          "secondary_standards_original", "cluster", "cluster_label", "subscore", "p_value", "p_value_printed",
          "p_value_calculated", "average_points_earned", "source_pdf_url", "released_pdf_page", "map_pdf_url",
          "map_page", "repeat_of", "notes",
          # step 3: added by pipeline/10_apply_crosswalk.py, checked by pipeline/validate_crosswalk.py
          "standard_ngls", "secondary_standards_ngls", "needs_review", "former_standard"]


def code_pattern(code):
    return next((name for name, p in PATTERNS.items() if p.match(code or "")), None)


def load_extractor():
    spec = importlib.util.spec_from_file_location("extract", os.path.join(ROOT, "pipeline", "03_extract.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def multiline_self_tests():
    """Explicit tests for multi-line cells, run on the extractor's own helpers."""
    ex = load_extractor()
    fails = []
    def t(name, got, want):
        if got != want:
            fails.append(f"{name}: got {got!r}, want {want!r}")
    t("wrapped code joins without a space", ex.join_wrapped_code("CCSS.Math.Content.7.\nEE.B.4"), "CCSS.Math.Content.7.EE.B.4")
    t("wrapped NGLS code joins", ex.join_wrapped_code("NGLS.Math.Content.NY-\n7.RP.3"), "NGLS.Math.Content.NY-7.RP.3")
    t("one-line code unchanged", ex.join_wrapped_code("CCSS.Math.Content.7.RP.A.2b"), "CCSS.Math.Content.7.RP.A.2b")
    t("wrapped cluster name joins with a space", ex.clean("Ratios and Proportional\nRelationships"), "Ratios and Proportional Relationships")
    t("wrapped type joins with a space", ex.clean("Multiple\nChoice"), "Multiple Choice")
    # two secondary codes in one cell, one per line, the second itself wrapped
    cols = ["Question", "Type", "Key", "Points", "Standard", "Cluster", "Secondary Standard(s)"]
    ci = {"q": 0, "type": 1, "key": 2, "points": 3, "std": 4, "cluster": 5, "sub": None, "sec": 6,
          "mcpv": None, "avg": None, "crpv": None}
    row = ["9", "Multiple\nChoice", "B", "1", "CCSS.Math.Content.7.\nNS.A.3", "The Number\nSystem",
           "CCSS.Math.Content.7.RP.A.3\nCCSS.Math.Content.7.\nEE.B.4a"]
    before = len(ex.unparsed)
    rec = ex.build_b_record(row, cols, ci, 2099, "may", "Session 1", "test://", 1)
    if rec is None:
        fails.append(f"two-code secondary cell did not parse: {ex.unparsed[before:]}")
    else:
        t("two secondary codes split", rec["secondary_standards_original"],
          ["CCSS.Math.Content.7.RP.A.3", "CCSS.Math.Content.7.EE.B.4a"])
        t("wrapped primary joined", rec["standard_original"], "CCSS.Math.Content.7.NS.A.3")
        t("wrapped cluster joined", rec["cluster"], "The Number System")
        t("wrapped type read", rec["question_type"], "multiple_choice")
        t("session from section row", rec["session"], 1)
    # a cell that is not codes must go to the unparsed list, not into a record
    bad = list(row)
    bad[6] = "see note"
    before = len(ex.unparsed)
    t("non-code secondary rejected", ex.build_b_record(bad, cols, ci, 2099, "may", None, "test://", 1), None)
    t("non-code secondary logged as unparsed", len(ex.unparsed) - before, 1)
    return fails


def main():
    items = json.load(open(ITEMS))
    audit = json.load(open(AUDIT))["years"]
    checks = {}

    def check(name, failures, detail=None):
        checks[name] = {"passed": not failures, "failures": failures, "detail": detail}

    by_year = Counter(r["year"] for r in items)
    years = sorted(set(by_year) | {int(y) for y in audit})

    # 1. row count per year
    fails, rows = [], []
    for y in years:
        want = FAMILY_A_COUNTS[y] if y in FAMILY_A_COUNTS else audit[str(y)]["table"]["row_count"]
        rows.append({"year": y, "records": by_year.get(y, 0), "expected": want})
        if by_year.get(y, 0) != want:
            fails.append(f"{y}: {by_year.get(y, 0)} records, expected {want}")
    check("Row count per year equals the audit", fails, rows)

    # 2. question numbers 2016-2026 equal the audit's list; 2013-2015 have none
    fails = []
    for y in years:
        got = sorted(r["question_number"] for r in items if r["year"] == y and r["question_number"] is not None)
        if y in FAMILY_A_COUNTS:
            if got:
                fails.append(f"{y}: question numbers present but 2013-2015 print none: {got}")
            missing_ids = [r["id"] for r in items if r["year"] == y and not r["item_id"]]
            if missing_ids:
                fails.append(f"{y}: records without item_id: {missing_ids}")
            continue
        want = sorted(audit[str(y)]["question_numbers"])
        if got != want:
            fails.append(f"{y}: only in items {sorted(set(got) - set(want))}, only in audit {sorted(set(want) - set(got))}")
    check("Question numbers equal the audit's list (2016-2026); 2013-2015 use item IDs", fails)

    # 3. ids
    dup = [i for i, n in Counter(r["id"] for r in items).items() if n > 1]
    bad_ids = []
    for r in items:
        want = (f"{r['course']}-{r['year']}-item-{r['item_id']}" if r["year"] in FAMILY_A_COUNTS
                else f"{r['course']}-{r['year']}-q{r['question_number']}")
        if r["id"] != want:
            bad_ids.append(f"{r['id']}: expected {want}")
    check("No duplicate ids; ids follow the course-year-question pattern", [f"duplicate id {d}" for d in dup] + bad_ids)

    # 4. standard codes
    fails = []
    for r in items:
        fw = r["standard_framework"]
        want_fw = "CCSS" if r["year"] <= 2022 else "NGLS"
        if fw != want_fw:
            fails.append(f"{r['id']}: framework {fw}, expected {want_fw} for {r['year']}")
        for code in [r["standard_original"]] + r["secondary_standards_original"]:
            pat = code_pattern(code)
            if pat not in ALLOWED.get(fw, ()):
                fails.append(f"{r['id']}: code {code!r} matches {pat or 'no known pattern'}")
    check("Every standard code matches a known pattern for its framework", fails,
          {k: v.pattern for k, v in PATTERNS.items()})

    # 5. p_value range
    fails = [f"{r['id']}: p_value {r['p_value']}" for r in items
             if r["p_value"] is not None and not (0 <= r["p_value"] <= 1)]
    check("p_value is between 0 and 1 or null", fails)

    # 6. CR p_value = average / points
    fails, checked = [], 0
    for r in items:
        if r["question_type"] != "constructed_response":
            if r["average_points_earned"] is not None:
                fails.append(f"{r['id']}: average_points_earned on a multiple-choice record")
            continue
        if r["p_value"] is None or r["average_points_earned"] is None:
            continue
        checked += 1
        calc = r["average_points_earned"] / r["points"]
        tol = 0.0051 if not r["p_value_calculated"] else 1e-9 + 0.00005
        if abs(calc - r["p_value"]) > tol:
            fails.append(f"{r['id']}: p_value {r['p_value']} vs {r['average_points_earned']} / {r['points']} = {calc:.4f}")
    check("Constructed response: p_value equals average_points_earned / points within rounding", fails,
          {"records_checked": checked})

    # 7. MC points and keys
    fails = []
    for r in items:
        if r["question_type"] == "multiple_choice":
            if r["points"] != 1:
                fails.append(f"{r['id']}: multiple choice with points {r['points']}")
            if not (r["answer_key"] and re.fullmatch(r"[A-D]", r["answer_key"])):
                fails.append(f"{r['id']}: multiple choice key {r['answer_key']!r}")
        elif r["question_type"] == "constructed_response":
            if r["answer_key"] is not None:
                fails.append(f"{r['id']}: constructed response with key {r['answer_key']!r}")
            if r["points"] not in (1, 2, 3):
                fails.append(f"{r['id']}: constructed response points {r['points']}")
        else:
            fails.append(f"{r['id']}: question_type {r['question_type']!r}")
    check("points is 1 for multiple choice; keys are A-D for multiple choice and null otherwise", fails)

    # 8. schema and provenance
    fails = []
    ids = {r["id"]: r for r in items}
    for r in items:
        if list(r) != FIELDS:
            fails.append(f"{r['id']}: fields differ from the schema")
        if (r["course"], r["exam_type"], r["grade"]) != ("grade-7", "grades-3-8", 7):
            fails.append(f"{r['id']}: course/exam_type/grade {r['course']}, {r['exam_type']}, {r['grade']}")
        if r["administration"] not in ("spring", "april", "may", "june"):
            fails.append(f"{r['id']}: administration {r['administration']!r}")
        for f in ("source_pdf_url", "map_pdf_url", "map_page"):
            if not r[f]:
                fails.append(f"{r['id']}: {f} missing")
        if r["year"] in FAMILY_A_COUNTS and not r["released_pdf_page"]:
            fails.append(f"{r['id']}: released_pdf_page missing")
        if r["p_value_calculated"] != (r["year"] == 2015 and r["question_type"] == "constructed_response"):
            fails.append(f"{r['id']}: p_value_calculated {r['p_value_calculated']}")
        if r["session"] not in (None, 1, 2):
            fails.append(f"{r['id']}: session {r['session']}")
        if r["repeat_of"]:
            e = ids.get(r["repeat_of"])
            if not e or e["year"] >= r["year"] or e["answer_key"] != r["answer_key"]:
                fails.append(f"{r['id']}: repeat_of {r['repeat_of']} is not an earlier record with the same key")
            if r["year"] != 2021:
                fails.append(f"{r['id']}: repeat_of set outside 2021")
    check("Schema, course fields, provenance and repeat links are well formed", fails)

    # 9. multi-line cells
    check("Multi-line cells (wrapped codes, two secondary codes, wrapped names) parse correctly",
          multiline_self_tests())

    passed = all(c["passed"] for c in checks.values())
    json.dump({"passed": passed, "records": len(items), "checks": checks}, open(OUT, "w"), indent=1, ensure_ascii=False)
    for name, c in checks.items():
        print(("PASS " if c["passed"] else "FAIL ") + name)
        for f in c["failures"][:20]:
            print("     - " + f)
    print(f"{len(items)} records; {'all checks passed' if passed else 'some checks failed'}")
    sys.exit(0 if passed else 1)


if __name__ == "__main__":
    main()
