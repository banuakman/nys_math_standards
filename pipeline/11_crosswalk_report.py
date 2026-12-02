"""Step 3: write reports/03-crosswalk.md from data/standards.json, data/crosswalk.json,
data/items.json, data/operational_items.json and reports/02-extract-log.json.

Run: python3 -I pipeline/11_crosswalk_report.py
"""
import json
import os
import re
from collections import Counter, defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "reports", "03-crosswalk.md")
YEARS = [2013, 2014, 2015, 2016, 2017, 2018, 2019, 2021, 2022, 2023, 2024, 2025, 2026]


def load(*p):
    return json.load(open(os.path.join(ROOT, *p), encoding="utf-8"))


def sort_key(s):
    m = re.match(r"^(NY-)?(\d)\.([A-Z]+)\.(\d+)(.*)$", s)
    return (-int(m.group(2)) if m.group(2) == "7" else int(m.group(2)), m.group(3), int(m.group(4)), m.group(5)) if m else (99, s, 0, "")


def main():
    standards = load("data", "standards.json")["standards"]
    std = {s["code"]: s for s in standards}
    cwdoc = load("data", "crosswalk.json")
    cw = cwdoc["entries"]
    by_code = {e["original_code"]: e for e in cw}
    by_code_short = {e["short_code"]: e for e in cw}
    items = load("data", "items.json")
    ops = load("data", "operational_items.json")
    log = load("reports", "02-extract-log.json")["repeats_2021"]

    def codes(r):
        return [r["standard_original"]] + list(r["secondary_standards_original"] or [])

    # questions per decided short code (the twelve standards the teacher decided on 2026-11-30)
    DECIDED = ("teacher_decision", "former")
    rel_by, op_by = defaultdict(list), defaultdict(list)
    for r in items:
        for c in set(codes(r)):
            e = by_code[c]
            if e["match_type"] in DECIDED:
                rel_by[e["short_code"]].append(r)
    for r in ops:
        for c in set(codes(r)):
            e = by_code[c]
            if e["match_type"] in DECIDED:
                op_by[e["short_code"]].append(r)
    decided_short = sorted({e["short_code"] for e in cw if e["match_type"] in DECIDED}, key=sort_key)
    review_left = sorted({e["short_code"] for e in cw if e["match_type"] == "review"}, key=sort_key)
    dec_items = [r for r in items if any(by_code[c]["match_type"] in DECIDED for c in codes(r))]
    dec_ops = [r for r in ops if any(by_code[c]["match_type"] in DECIDED for c in codes(r))]
    former_items = [r for r in items if r["former_standard"]]
    former_ops = [r for r in ops if r["former_standard"]]

    L = []
    w = L.append
    w("# Step 3: standards reference and crosswalk\n")
    w("Built by `pipeline/08_standards.py` (data/standards.json), `pipeline/09_crosswalk.py` (data/crosswalk.json) and "
      "`pipeline/10_apply_crosswalk.py` (the Next Generation fields on every record); checked by "
      "`pipeline/validate_crosswalk.py`, which runs in CI. This report: `pipeline/11_crosswalk_report.py`.\n")

    w("## Summary\n")
    mt = Counter(e["match_type"] for e in cw)
    mts = {m: len({e["short_code"] for e in cw if e["match_type"] == m}) for m in mt}
    w(f"- **{len(cw)} distinct codes** are printed in `data/items.json` and `data/operational_items.json` "
      f"(primary and secondary, every printed style). Every one has a crosswalk entry.")
    w(f"- **{len(standards)} standards** in `data/standards.json`: all {sum(s['grade'] == 7 for s in standards)} Grade 7 "
      f"standards and sub-standards, plus {sum(s['grade'] == 6 for s in standards)} Grade 6 ones that the data uses.")
    w(f"- **Teacher decisions (2026-11-30):** {len(decided_short)} Common Core standards had no clean Next Generation "
      f"equivalent. A teacher reviewed them: {mts.get('teacher_decision', 0)} now map to a chosen Next Generation "
      f"standard and {mts.get('former', 0)} are kept as former standards. They cover {len(dec_items)} released "
      f"questions and {len(dec_ops)} operational map rows (primary or secondary).")
    w(f"- **Former standards:** {len(former_items)} released questions and {len(former_ops)} operational map rows have "
      f"a former standard as their primary code (`former_standard` true).")
    w(f"- **Waiting on review: {len(review_left)} standards.** `needs_review` is false on every record.\n")
    w("| match_type | Printed codes | Distinct standards | Meaning |\n|---|---|---|---|")
    meaning = {"same": "already a Next Generation code", "direct": "Common Core code whose Next Generation standard "
               "has the same number and, per NYSED's crosswalk, the same content", "teacher_decision": "no clean "
               "equivalent; a teacher chose the Next Generation standard (decision_date 2026-11-30)", "former": "tested "
               "before 2023 and no longer in Grade 7; kept under its Common Core code, ngls_code null", "excluded": "Grade 3 codes printed in the 2023 technical-report "
               "map, which does not match its test; not counted anywhere"}
    for m in ("same", "direct", "teacher_decision", "former", "excluded"):
        w(f"| {m} | {mt.get(m, 0)} | {mts.get(m, 0)} | {meaning[m]} |")
    w("")
    w("A printed code is one spelling as it appears in a PDF, so one standard can have up to three printed codes "
      "(for example `CCSS.Math.Content.7.RP.A.2b`, `7.RP.2b` and `7.RP,2,b`). Every spelling of a standard always "
      "gets the same match_type.\n")

    w("## Sources\n")
    w("NYSED's own documents, saved by hand in `data/raw/standards/` (www.nysed.gov is not reachable from the "
      "pipeline) and listed in `data/manifest.json`:\n")
    w("- Grade 7 crosswalk: " + cwdoc["sources"][0])
    w("- Grade 6 crosswalk: " + cwdoc["sources"][1])
    w("- NYS Next Generation Mathematics Learning Standards (P-12): " + cwdoc["sources"][2] + "\n")
    w("Both crosswalks print the NYS P-12 Common Core (CCLS) standard beside the Next Generation standard. Every page "
      "is footed \"NYSED Grade 7 Draft\" / \"NYSED Grade 6 Draft\". The Next Generation text in `data/standards.json` "
      "comes from the final P-12 document, not from the draft crosswalk; where the two differ, it is in small wording "
      "(for example \"organized list\" in the crosswalk, \"organized lists\" in the standards). NYSED also publishes a "
      "Grade 7 \"snapshot\" (https://www.nysed.gov/sites/default/files/programs/curriculum-instruction/"
      "nys-math-standards-grade-7-snapshot.pdf); it was not downloaded or used, because the crosswalk prints both "
      "texts in full, which is what the comparison needs.\n")

    w("## How each code was classified\n")
    w("- **same**: a `NGLS.Math.Content.NY-…` code. ngls_code is its short form (NY-7.RP.2b).")
    w("- **direct**: a Common Core code is direct only if two things hold. First, a Next Generation standard exists with "
      "the same domain, number and letter once the cluster letter is removed (7.RP.A.2b becomes 7.RP.2b, which matches "
      "NY-7.RP.2b). Second, the crosswalk shows the two statements cover the same content. Changes that do not alter "
      "what is assessed are allowed: an example moved into \"e.g.\", a new clarifying note, or a synonym such as "
      "\"real-life\" for \"real-world\". Each direct entry's `note` says what changed.")
    w("- **teacher_decision** and **former**: everything else. NYSED removed the standard, or rewrote the statement so "
      "that it assesses something different (content added, dropped or narrowed). These twelve standards were left "
      "unmapped in step 3 and put on a review list; a teacher reviewed the list and decided each one on 2026-11-30 "
      "(next section). No Next Generation code was assigned to them without that decision.")
    w("- 7.EE.B.4 (the secondary standard of 2017 Q16) is the parent standard and maps directly to NY-7.EE.4, as the "
      "brief says.")
    w("- **excluded**: the six Grade 3 codes on rows 33-38 of the 2023 technical-report map (decision of 2026-11-29). "
      "Not in standards.json and not in any count.\n")

    # ------------------------------------------------------------- decisions
    w("## The teacher's decisions\n")
    w(f"Step 3 put {len(decided_short)} Common Core standards on a review list. A teacher reviewed the list and "
      "decided each one on 2026-11-30; the project owner sent the decisions on 2026-12-02. They are recorded in "
      "`pipeline/09_crosswalk.py` (DECISIONS and TEACHER_TARGETS), so a rebuild keeps them. Each decision is one of "
      "three:\n")
    w("1. **Same-numbered Next Generation standard** (match_type teacher_decision): the questions still fit the new "
      "standard.")
    w("2. **A Grade 6 standard** (match_type teacher_decision): NYSED moved the content to Grade 6.")
    w("3. **Former standard** (match_type former): tested before 2023 and no longer in Grade 7. The questions stay "
      "visible under their Common Core code and carry `former_standard` true when it is their primary code.\n")
    w("A decision applies to every question printed with that code. The questions are listed so a sample can be "
      "opened: \"question p.\" is the page of the released PDF (2013-2015); \"map p.\" is the page of the map to the "
      "standards at the end of that year's released PDF, where the question number leads to the question.\n")
    def decision(e):
        if e["match_type"] == "former":
            return "former standard"
        same = e["ngls_code"] == "NY-" + e["short_code"]
        return f"{e['ngls_code']}" + (" (same number)" if same else f" (Grade {e['ngls_code'][3]})")

    w("| # | Common Core | Decision | What changed (NYSED crosswalk) | Released questions | Operational rows |\n"
      "|---|---|---|---|---|---|")
    for i, s in enumerate(decided_short, 1):
        e = next(x for x in cw if x["short_code"] == s)
        w(f"| {i} | {s} | {decision(e)} | {e['note']} | {len(rel_by[s])} | {len(op_by[s])} |")
    w("")
    for i, s in enumerate(decided_short, 1):
        e = next(x for x in cw if x["short_code"] == s)
        ng = e["same_number_ngls_code"]
        w(f"### {i}. {s}: {decision(e)}\n")
        w(f"**Why it needed a decision:** {e['note']}\n")
        w("| Common Core (NYS P-12 CCLS) | Next Generation |\n|---|---|")
        right = f"**{ng}** {std[ng]['description']}" if ng else "No Next Generation standard with this number."
        if s.startswith("7.SP.") and s[5:] in ("1", "2", "5", "6", "7a", "7b"):
            right = (f"**{ng}** (a different standard) {std[ng]['description']}" if ng else
                     "Crosswalk: STANDARD REMOVED.")
        if e["ngls_code"] and e["ngls_code"] != ng:
            t = e["ngls_code"]
            right = f"Chosen: **{t}** {std[t]['description']}"
        w(f"| **{s}** {e['ccss_text']} (Grade {s[0]} crosswalk, page {e['ccss_source_page']}) | {right} |")
        w("")
        recs = sorted(rel_by[s], key=lambda r: (r["year"], r["question_number"] or 0, r["item_id"] or ""))
        prim = sum(1 for r in recs if by_code[r["standard_original"]]["short_code"] == s)
        w(f"**Released questions: {len(recs)}** ({prim} primary, {len(recs) - prim} secondary). "
          f"**Operational map rows: {len(op_by[s])}** (full-test counts, all years).\n")
        if recs:
            parts = []
            for r in recs:
                label = f"{r['year']} Q{r['question_number']}" if r["question_number"] else f"{r['year']} item {r['item_id']}"
                page = (f"question p. {r['released_pdf_page']}" if r["released_pdf_page"]
                        else f"map p. {r['map_page']}")
                tag = "" if by_code[r["standard_original"]]["short_code"] == s else " (secondary)"
                rep = f" = {r['repeat_of'].replace('grade-7-', '').replace('-q', ' Q')}" if r["repeat_of"] else ""
                parts.append(f"{label}{tag}{rep} [{page}]")
            w("Questions: " + "; ".join(parts) + ".\n")

    # ------------------------------------------------------------- direct list
    w("## Direct matches and what changed in the wording\n")
    w("For checking. Each line is one Common Core standard and the Next Generation standard it maps to.\n")
    w("| Common Core | Next Generation | What changed |\n|---|---|---|")
    for s in sorted({e["short_code"] for e in cw if e["match_type"] == "direct"}, key=sort_key):
        e = next(x for x in cw if x["short_code"] == s and x["match_type"] == "direct")
        w(f"| {s} | {e['ngls_code']} | {e['note']} |")
    w("")

    w("## Excluded codes\n")
    w("| Printed code | Map rows | Reason |\n|---|---|---|")
    for e in cw:
        if e["match_type"] == "excluded":
            w(f"| `{e['original_code']}` | {e['records']['operational_items']} (2023 technical report) | {e['reason']} |")
    w("")

    # ------------------------------------------------------------- zero questions
    w("## Grade 7 standards with zero questions\n")
    prim_rel, sec_rel, prim_op = Counter(), Counter(), Counter()
    for r in items:
        if r["standard_ngls"]:
            prim_rel[r["standard_ngls"]] += 1
        for c in r["secondary_standards_ngls"]:
            if c:
                sec_rel[c] += 1
    for r in ops:
        if r["standard_ngls"]:
            prim_op[r["standard_ngls"]] += 1
    w("Counted after the crosswalk, as primary standard unless the column says secondary. Questions on a former "
      "standard are not counted under any Next Generation standard.\n")
    w("| Standard | Summary | Released (primary) | Released (secondary) | Operational rows | Note |\n|---|---|---|---|---|---|")
    for s in standards:
        if s["grade"] != 7:
            continue
        c = s["code"]
        if prim_rel[c] == 0 and prim_op[c] == 0:
            kids = [k for k in std if std[k]["parent_code"] == c]
            note = []
            if kids:
                note.append("parent standard; questions are coded to its parts " + ", ".join(k[len(c):] for k in kids))
            fm = [x for x in decided_short if "NY-" + x == c and by_code_short[x]["match_type"] == "former"]
            if fm:
                note.append(f"Common Core {fm[0]} is a former standard; NY-7.SP.1 is a different standard")
            w(f"| {c} | {s['short_description']} | {prim_rel[c]} | {sec_rel[c]} | {prim_op[c]} | {'; '.join(note)} |")
    w("")

    # ------------------------------------------------------------- repeats
    w("## The 2021 repeat comparisons\n")
    vis = [e for e in log if e.get("linked_by") == "visual comparison"]
    notv = [e for e in log if e.get("visual_check")]
    w(f"The 8 possible repeats from `reports/02-extraction.md` were compared by rendering both PDF pages as images. "
      f"**{len(vis)} are identical** (same wording, numbers, figure and answer choices) and now have `repeat_of` with "
      f"a note that the link was made by visual comparison; **{len(notv)} is a different question** and stays unlinked. "
      f"With the 12 links made from the text layer in step 2, 19 of the 26 2021 questions repeat a 2019 question.\n")
    w("| 2021 question (page) | Compared with (page) | Result |\n|---|---|---|")
    for e in vis:
        w(f"| {e['id'].replace('grade-7-', '')} ({e['pages'][0]}) | {e['repeat_of'].replace('grade-7-', '')} ({e['pages'][1]}) | identical, linked |")
    for e in notv:
        w(f"| {e['id'].replace('grade-7-', '')} | 2019-q3 | {e['visual_check']}; not linked |")
    w("")
    w("No pair was doubtful. The earlier candidates with the same key and standard from 2013, 2014 and 2017 were "
      "also looked at and are different questions.\n")

    with open(OUT, "w") as f:
        f.write("\n".join(L))
    print(f"wrote {OUT}")


if __name__ == "__main__":
    main()
