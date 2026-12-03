"""Step 2b-3: cross-check data/operational_items.json against data/items.json and write
reports/02b-operational-counts.md (scored and released questions per standard per year).

Cross-check (neither data file is changed):
  - 2016-2025: every released question must have a map row with the same year, question
    number and standard (compared as printed). Type and points differences are listed too.
  - 2013-2015: released questions have no question numbers (docs/data-decisions.md, decision 6), so they
    are checked by standard only: for each standard, the number of released questions must
    not exceed the number of map rows. Codes are compared in short form for this check only
    (CCSS.Math.Content.7.NS.A.1d and the released "7.NS,1,d" both become 7.NS.1d).
  - 2026: no technical report, so nothing to check against.

Counts use the primary standard only, under its Next Generation code from data/crosswalk.json
(step 3): every record counts under standard_ngls. The rows come in three groups: Grade 7
standards, Grade 6 standards tested on Grade 7 tests, and former standards (Common Core codes the
teacher's decisions of 2026-11-30 keep as former: 7.SP.1, 7.SP.2, 6.SP.4), each under its Common
Core short code. The six "excluded" Grade 3 codes of the 2023 map are not counted. Years whose map does not match the test (2021,
2023) and years with no map (2026) show released counts only.

Usage: python3 -I pipeline/07_operational_report.py
"""
import json, os, re
from collections import Counter, defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OPS = os.path.join(ROOT, "data", "operational_items.json")
ITEMS = os.path.join(ROOT, "data", "items.json")
OUT_MD = os.path.join(ROOT, "reports", "02b-operational-counts.md")
OUT_JSON = os.path.join(ROOT, "reports", "02b-crosscheck.json")
CROSSWALK = os.path.join(ROOT, "data", "crosswalk.json")
STANDARDS = os.path.join(ROOT, "data", "standards.json")

YEARS = [2013, 2014, 2015, 2016, 2017, 2018, 2019, 2021, 2022, 2023, 2024, 2025, 2026]
NO_QNUM_YEARS = (2013, 2014, 2015)

# One-sentence summaries of the three former standards (Common Core wording, tested before 2023 and
# no longer in Grade 7). Written for this project, not NYSED's wording.
FORMER_SUMMARY = {
    "6.SP.4": "Former standard: display numerical data in dot plots, histograms, and box plots.",
    "7.SP.1": "Former standard: understand random sampling and why representative samples support inferences.",
    "7.SP.2": "Former standard: use random samples to draw inferences about a population and gauge variation.",
}

# Inventory reported before parsing (PDF pages; printed page numbers in brackets).
INVENTORY = {
    2013: ("ccmath7imrev.pdf (item map)", "1-3", "Question, Type, Points, Standards"),
    2014: ("ccmath7im14.pdf (item map)", "1-3", "Question, Type, Points, Standard"),
    2015: ("ccmath7im15.pdf (item map)", "1-3", "Question, Type, Points, Standard, Secondary Standard(s)"),
    2016: ("Technical report, Table G11", "167-169 [156-158]", "Item, Type, Points, Standard"),
    2017: ("Technical report, Table G11", "169-170 [156-157]", "Item, Type, Points, Standard"),
    2018: ("Technical report, Table G11", "168-169 [155-156]", "Item, Type, Points, Standard"),
    2019: ("Technical report, Table G11", "170-172 [159-161]", "Question, Type, Points, Standard, Cluster, Subscore"),
    2021: ("Technical report, Table B.11", "56-58 [51-53]", "Question, Type, Points, Standard, Cluster, Subscore"),
    2022: ("Technical report, Table G11", "164-166 [153-155]", "Question, Type, Points, Standard, Cluster, Subscore"),
    2023: ("Technical report, Table G11", "163-166 [151-154]", "Item, Type, Points, Standard, Cluster, Subscore Category"),
    2024: ("Technical report, Table G11", "149-151 [141-143]", "Item, Type, Points, Standard, Cluster, Subscore Category"),
    2025: ("Technical report, Table G11", "147-148 [139-140]", "Item, Type, Points, Standard, Cluster, Subscore Category"),
    2026: ("No technical report published", "", ""),
}


def short(code):
    """Short form for comparison and display only. Never written back to the data."""
    m = re.match(r"^CCSS\.Math\.Content\.(\d)\.([A-Z]+)\.[A-Z]\.(.+)$", code)
    if m:
        return f"{m.group(1)}.{m.group(2)}.{m.group(3)}"
    m = re.match(r"^NGLS\.Math\.Content\.(NY-\d\.[A-Z]+\..+)$", code)
    if m:
        return m.group(1)
    m = re.match(r"^(\d)\.([A-Z]+)[.,](.+)$", code)  # 2013-2015 released: 7.NS.1d, 7.NS,1,d, 6.SP,4
    if m:
        return f"{m.group(1)}.{m.group(2)}.{m.group(3).replace(',', '')}"
    raise ValueError(code)


def sort_key(s):
    m = re.match(r"^(NY-)?(\d)\.([A-Z]+)\.(\d+)(.*)$", s)
    return (int(m.group(2)), m.group(3), int(m.group(4)), m.group(5)) if m else (99, s, 0, "")


def main():
    ops = json.load(open(OPS))
    items = json.load(open(ITEMS))
    op_years = sorted({r["year"] for r in ops})
    flagged = sorted({r["year"] for r in ops if not r["map_matches_test"]})

    # ---------------------------------------------------------------- cross-check
    by_q = {(r["year"], r["question_number"]): r for r in ops}
    mismatches, other_diffs, not_checkable = [], [], []
    for it in sorted(items, key=lambda x: (x["year"], x["question_number"] or 0, x["item_id"] or "")):
        y = it["year"]
        if y not in op_years:
            not_checkable.append(it["id"])
            continue
        if y in NO_QNUM_YEARS:
            continue
        op = by_q.get((y, it["question_number"]))
        if op is None:
            mismatches.append({"id": it["id"], "year": y, "question_number": it["question_number"],
                               "problem": "no map row with this question number",
                               "released_standard": it["standard_original"], "map_standard": None,
                               "map_page": None})
            continue
        if op["standard_original"] != it["standard_original"]:
            mismatches.append({"id": it["id"], "year": y, "question_number": it["question_number"],
                               "problem": "standard differs",
                               "released_standard": it["standard_original"],
                               "map_standard": op["standard_original"], "map_page": op["source_page"]})
        diffs = []
        if op["question_type"] != it["question_type"]:
            diffs.append(f"type {it['question_type']} vs map {op['question_type']}")
        if op["points"] != it["points"]:
            diffs.append(f"points {it['points']} vs map {op['points']}")
        if diffs:
            other_diffs.append({"id": it["id"], "year": y, "question_number": it["question_number"],
                                "differences": diffs, "map_page": op["source_page"]})
    # 2013-2015: by standard
    std_checks = []
    for y in NO_QNUM_YEARS:
        rel = Counter(short(it["standard_original"]) for it in items if it["year"] == y)
        mp = Counter(short(r["standard_original"]) for r in ops if r["year"] == y)
        for s, n in sorted(rel.items(), key=lambda kv: sort_key(kv[0])):
            if n > mp.get(s, 0):
                ids = [it["id"] for it in items if it["year"] == y and short(it["standard_original"]) == s]
                std_checks.append({"year": y, "standard": s, "released": n, "map_rows": mp.get(s, 0), "ids": ids})

    # ---------------------------------------------------------------- counts
    # Counting key: the Next Generation code; "former" (and any "review") codes keep their own
    # Common Core row.
    cw = {e["original_code"]: e for e in json.load(open(CROSSWALK))["entries"]}
    standards = json.load(open(STANDARDS))["standards"]
    summary = {st["code"]: st["short_description"] for st in standards}

    def row_key(code):
        e = cw[code]
        if e["match_type"] == "excluded":
            return None
        if e["match_type"] == "former":
            return "former:" + e["short_code"]
        return e["ngls_code"] if e["ngls_code"] else "review:" + e["short_code"]

    scored = defaultdict(Counter)
    released = defaultdict(Counter)
    for r in ops:
        k = row_key(r["standard_original"])
        if k:
            scored[r["year"]][k] += 1
    for it in items:
        k = row_key(it["standard_original"])
        if k:
            released[it["year"]][k] += 1
    usable = lambda y: y in op_years and y not in flagged

    def count_of(y, k):
        """Scored where the map is usable, else released: the number in the Total column."""
        return scored[y].get(k, 0) if usable(y) else released[y].get(k, 0)

    def group_rows():
        """The three groups of rows: Grade 7 standards (all listed), Grade 6 standards with questions,
        and former standards (Common Core codes kept as former by the teacher's decisions)."""
        g7 = [st["code"] for st in standards if st["grade"] == 7]
        g6 = [st["code"] for st in standards if st["grade"] == 6
              and any(scored[y].get(st["code"]) or released[y].get(st["code"]) for y in YEARS)]
        keys = {k for y in YEARS for k in list(scored[y]) + list(released[y])}
        former = sorted((k for k in keys if k.startswith("former:")), key=lambda k: sort_key(k[7:]))
        review = sorted((k for k in keys if k.startswith("review:")), key=lambda k: sort_key(k[7:]))
        known = set(g7) | set(g6) | set(former) | set(review)
        assert keys <= known, f"counted keys with no row: {sorted(keys - known)}"
        return [("Grade 7 standards", g7), ("Grade 6 standards tested on Grade 7 tests", g6),
                ("Former standards", former)] + ([("Waiting on review", review)] if review else [])

    def counts_table(years, rows, label_total):
        head = "| Standard | Summary | " + " | ".join(
            f"{y}{' †' if y in flagged else (' ‡' if y not in op_years else '')}" for y in years) + " | Total |"
        lines = [head, "|---|---|" + "---|" * len(years) + "---|"]
        for k in rows:
            cells = []
            for y in years:
                rel = released[y].get(k, 0)
                if usable(y):
                    sc = scored[y].get(k, 0)
                    cells.append("" if sc == 0 and rel == 0 else f"{sc} / {rel}")
                else:
                    cells.append("" if rel == 0 else f"– / {rel}")
            total = sum(count_of(y, k) for y in years)
            if k.startswith("review:"):
                label, summ = f"{k[7:]} (review)", "Common Core code waiting on review; see reports/03-crosswalk.md"
            elif k.startswith("former:"):
                label, summ = f"{k[7:]} (former)", FORMER_SUMMARY[k[7:]]
            else:
                label, summ = k, summary[k]
            lines.append(f"| {label} | {summ} | " + " | ".join(cells) + f" | {total or ''} |")
        tot = []
        for y in years:
            rel = sum(released[y].get(k, 0) for k in rows)
            sc = sum(scored[y].get(k, 0) for k in rows)
            tot.append(f"**{sc} / {rel}**" if usable(y) else f"**– / {rel}**")
        lines.append(f"| **{label_total}** | | " + " | ".join(tot)
                     + f" | **{sum(count_of(y, k) for y in years for k in rows)}** |")
        return "\n".join(lines)

    # ---------------------------------------------------------------- report
    L = []
    L.append("# Step 2b: Grade 7 questions per standard, full test and released\n")
    L.append("How many questions each standard had on the whole Grade 7 Mathematics test each year "
             "(the operational item map), next to how many of those questions were released.\n")
    L.append("Data: `data/operational_items.json` (one row per map row, values as printed), built by "
             "`pipeline/06_extract_operational.py`; this report and `reports/02b-crosscheck.json` by "
             "`pipeline/07_operational_report.py`.\n")

    L.append("## Sources and the maps found\n")
    L.append("- 2013-2015: the item map PDFs already in `data/raw` (they cover the whole test).")
    L.append("- 2016-2025: the yearly *NYS Grades 3-8 English Language Arts and Mathematics Technical Report*, "
             "appendix *Operational Item Maps*, table *Mathematics Grade 7 Operational Item Map*. Downloaded by hand "
             "into `data/raw/technical-reports/` because www.nysed.gov is unreachable from the pipeline.")
    L.append("- 2016's report is not linked on the index page; the file is on the server under the same naming pattern.")
    L.append("- 2026: no technical report has been published, so only released data exists.")
    L.append("- 2020: no test.\n")
    L.append("| Year | Map | PDF pages [printed] | Columns as printed | Map rows | Released |")
    L.append("|---|---|---|---|---|---|")
    for y in YEARS:
        src, pages, cols = INVENTORY[y]
        n_map = sum(scored[y].values()) if y in op_years else "–"
        L.append(f"| {y} | {src} | {pages} | {cols} | {n_map} | {sum(released[y].values())} |")
    L.append("")
    L.append("Question numbers skip in every map, so a map lists the scored questions only, not every slot in the test booklet. "
             "The technical-report maps have no Key or P-value columns. Cluster and Subscore exist only from 2019.\n")

    L.append("## Scored versus released, per year\n")
    L.append("| Year | Scored questions in the map | Released questions | Map matches the test? |")
    L.append("|---|---|---|---|")
    for y in YEARS:
        if y not in op_years:
            L.append(f"| {y} | no map | {sum(released[y].values())} | released data only |")
        else:
            ok = "yes" if y not in flagged else "**no**, see below"
            L.append(f"| {y} | {sum(scored[y].values())} | {sum(released[y].values())} | {ok} |")
    L.append("")

    L.append("## Maps that do not match their test\n")
    L.append("Both are extracted as printed into `data/operational_items.json` with `map_matches_test: false` and a note. "
             "Their scored counts are left out of the tables below (decision, 2026-11-30).\n")
    L.append("- **2021 (Table B.11, PDF pages 56-58).** The map lists 41 questions in Sessions 1 and 2, including 15 "
             "constructed-response questions. The 2021 test was Session 1 only, with 26 multiple-choice questions, all released. "
             "Every row equals the 2019 map row in the same position (type, points, standard, cluster, subscore); "
             "only the numbering differs (1-41 instead of 2019's 1-48 with gaps). Rows 1-26 match the 26 released 2021 "
             "questions exactly (so the cross-check finds no 2021 mismatch); rows 27-41 are the 2019 Session 2, "
             "which was not given in 2021.")
    L.append("- **2023 (Table G11, PDF pages 163-166).** Rows 33-38 carry Grade 3 Common Core codes "
             "(CCSS.Math.Content.3.OA.A.1, 3.NF.A.2b, 3.MD.C.7d, 3.MD.A.2, 3.G.A.2, 3.OA.D.8). The Grade 7 standards that the "
             "released 2023 map gives for Q33-38 appear on rows 39-44 here, so Session 2 looks shifted by six rows. "
             "Constructed-response points also differ from the released map. "
             "Checked by eye on 2026-11-30: PDF pages 163-166 were rendered as images and all 41 extracted rows match "
             "the printed table, including the Grade 3 rows, the shift and the three rows rebuilt from the text layer "
             "(Q6, Q30, Q46). The error is in NYSED's PDF, not in the extraction, so 2023 stays on released counts "
             "and no row was corrected.\n")

    L.append("## Cross-check against data/items.json\n")
    L.append("Rule: every released question should have a map row with the same year, question number and standard "
             "(compared exactly as printed). Neither file was changed.\n")
    n_checked = sum(1 for it in items if it["year"] in op_years and it["year"] not in NO_QNUM_YEARS)
    by_year = Counter(m["year"] for m in mismatches)
    L.append(f"- Checked by question number: {n_checked} released questions (2016-2025).")
    L.append(f"- Mismatches: **{len(mismatches)}**, by year: " +
             (", ".join(f"{y}: {n}" for y, n in sorted(by_year.items())) or "none") + ".")
    clean_years = [y for y in op_years if y not in NO_QNUM_YEARS and by_year.get(y, 0) == 0]
    L.append(f"- Years where every released question matches: {', '.join(map(str, clean_years)) or 'none'}.")
    L.append(f"- Not checkable: the {len(not_checkable)} released 2026 questions (no map).")
    L.append("- 2013-2015 are checked by standard only (released questions have no question numbers; decision 6): "
             + (f"**{len(std_checks)}** standards have more released questions than map rows." if std_checks
                else "every released standard has at least as many map rows as released questions.") + "\n")

    if mismatches:
        L.append("### Mismatches (year, question number, standard)\n")
        L.append("| Released record | Problem | Released standard | Map standard | Map page |")
        L.append("|---|---|---|---|---|")
        for m in mismatches:
            L.append(f"| {m['id']} | {m['problem']} | {m['released_standard']} | {m['map_standard'] or '–'} | {m['map_page'] or '–'} |")
        L.append("")
    if std_checks:
        L.append("### 2013-2015 standards with more released questions than map rows\n")
        L.append("| Year | Standard | Released | Map rows | Released records |")
        L.append("|---|---|---|---|---|")
        for c in std_checks:
            L.append(f"| {c['year']} | {c['standard']} | {c['released']} | {c['map_rows']} | {', '.join(c['ids'])} |")
        L.append("")
    if other_diffs:
        L.append("### Type or points differences\n")
        L.append("Not part of the matching rule; listed for information. In 2023-2025 every 2- and 3-point "
                 "constructed-response question in the released map is printed one point lower in the technical report.\n")
        L.append("| Released record | Differences | Map page |")
        L.append("|---|---|---|")
        for d in other_diffs:
            L.append(f"| {d['id']} | {'; '.join(d['differences'])} | {d['map_page']} |")
        L.append("")

    L.append("## Questions per standard by year\n")
    L.append("Each cell is **scored / released**: questions on the whole test (operational map) and questions released. "
             "Primary standard only; a blank cell means none.\n")
    L.append("- Every question counts under its Next Generation standard from `data/crosswalk.json`. Common Core "
             "codes count under the Next Generation standard they map to directly (for example 7.RP.A.2b under "
             "NY-7.RP.2b) or under the standard a teacher chose on 2026-11-30 (for example 7.SP.C.5 under NY-6.SP.6); "
             "`reports/03-crosswalk.md` lists those decisions.")
    L.append("- The rows come in three groups. **Grade 7 standards** lists every Grade 7 standard, including those "
             "with no questions. **Grade 6 standards tested on Grade 7 tests** lists the Grade 6 standards with "
             "questions: some questions were mapped to a Grade 6 standard as printed, and four Common Core Grade 7 "
             "statistics and probability standards moved to Grade 6. **Former standards** are 7.SP.1, 7.SP.2 and "
             "6.SP.4: tested before 2023 and no longer in Grade 7, so they keep their Common Core code.")
    L.append("- † map does not match the test: released count only (– / n).")
    L.append("- ‡ no map published: released count only (– / n).")
    L.append("- **Total** adds the scored count for each year with a usable map and the released count for 2021, 2023 "
             "and 2026.")
    L.append("- Summary is a one-sentence summary written for this project (`data/standards.json`), not NYSED's wording.")
    L.append("- The six Grade 3 codes in the 2023 map are excluded and not counted.\n")
    groups = group_rows()
    L.append("| Group | Standards | Released questions | Total |")
    L.append("|---|---|---|---|")
    for name, rows in groups:
        rel = sum(released[y].get(k, 0) for y in YEARS for k in rows)
        tot = sum(count_of(y, k) for y in YEARS for k in rows)
        L.append(f"| {name} | {len(rows)} | {rel} | {tot} |")
    all_rows = [k for _, rows in groups for k in rows]
    L.append(f"| **All** | {len(all_rows)} | {sum(released[y].get(k, 0) for y in YEARS for k in all_rows)} | "
             f"{sum(count_of(y, k) for y in YEARS for k in all_rows)} |\n")
    for name, rows in groups:
        L.append(f"### {name}\n")
        L.append(counts_table(YEARS, rows, "Subtotal"))
        L.append("")
    L.append("")

    with open(OUT_MD, "w") as f:
        f.write("\n".join(L))
    with open(OUT_JSON, "w") as f:
        json.dump({"mismatches": mismatches, "standard_checks_2013_2015": std_checks,
                   "other_differences": other_diffs, "not_checkable": not_checkable}, f, indent=1)
        f.write("\n")
    print(f"mismatches {len(mismatches)} {dict(by_year)}; std checks {len(std_checks)}; other diffs {len(other_diffs)}")


if __name__ == "__main__":
    main()
