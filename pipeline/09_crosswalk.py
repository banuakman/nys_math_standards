"""Step 3 Part B: build data/crosswalk.json, one entry per standard code as printed in
data/items.json or data/operational_items.json (primary or secondary, every printed style).

Sources (saved by hand in data/raw/standards/, listed in data/manifest.json):
  - NYSED Grade 7 crosswalk  (nys-math-standards-grade-7-crosswalk.pdf)
  - NYSED Grade 6 crosswalk  (nys-math-standards-grade-6-crosswalk.pdf)
  - The P-12 Next Generation standards (via data/standards.json, pipeline/08_standards.py)

match_type:
  same      the code is already a Next Generation code; ngls_code is its short form.
  direct    the Common Core code has a Next Generation standard with the same domain, number and
            letter (once the Common Core cluster letter is removed) AND the NYSED crosswalk shows the
            two statements cover the same content. Wording changes, examples moved into "e.g.," and new
            notes that do not change what is assessed are allowed; each one is described in note.
  teacher_decision
            the statement was changed in a way that changes what is assessed, or the standard was removed
            or moved; a teacher chose the Next Generation standard (TEACHER_TARGETS, decided 2026-11-30).
            ngls_code is that choice; decision_date records the date.
  former    removed from Grade 7 with no Next Generation equivalent; the teacher kept it as a former
            standard (tested before 2023, no longer in Grade 7). ngls_code is null.
  review    (none left) a code waiting for a teacher's decision; ngls_code null. The validator fails on it.
  excluded  the six Grade 3 codes printed in the 2023 technical-report map, which does not match its
            test (decision by the project owner, 2026-11-29). ngls_code null; kept out of every count.

The decision for each Common Core standard is the table DECISIONS below, made by reading the two
columns of the NYSED crosswalk side by side. The script only applies it, extracts the Common Core
text from the crosswalk for the record, and checks every code is covered.

Run: python3 -I pipeline/09_crosswalk.py   (after 08_standards.py)
"""
import json
import os
import re
from collections import Counter

import pdfplumber

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "data", "raw", "standards")
BASE_URL = "https://www.nysed.gov/sites/default/files/programs/curriculum-instruction/"
CROSSWALKS = {7: "nys-math-standards-grade-7-crosswalk.pdf", 6: "nys-math-standards-grade-6-crosswalk.pdf"}
OUT = os.path.join(ROOT, "data", "crosswalk.json")
EXCLUDED_REASON = "printed in a map that does not match its test"

# Common Core short code -> (match_type, text). For "direct" the text is a note on what changed in
# the wording; for "teacher_decision" and "former" it is what the crosswalk shows (the reason the
# standard needed a teacher's decision), kept as the entry's note.
DECISIONS = {
    "7.RP.1": ("direct", "Same statement; the walking example became an e.g. and the units clause became a note."),
    "7.RP.2": ("direct", "Same statement."),
    "7.RP.2a": ("direct", "Same statement; the strategies example became a note."),
    "7.RP.2b": ("direct", "Same statement."),
    "7.RP.2c": ("direct", "'Represent proportional relationships by equations' reworded to 'using an equation'; same example."),
    "7.RP.2d": ("direct", "Same statement."),
    "7.RP.3": ("direct", "Same statement; the list of percent problems became a note."),
    "7.NS.1a": ("direct", "Same statement; the hydrogen-atom example was dropped."),
    "7.NS.1b": ("direct", "Same statement with 'Understand addition of rational numbers;' added in front."),
    "7.NS.1c": ("direct", "Same statement."),
    "7.NS.1d": ("direct", "Same statement."),
    "7.NS.2a": ("direct", "Same statement."),
    "7.NS.2b": ("direct", "Same statement."),
    "7.NS.2c": ("direct", "Same statement."),
    "7.NS.2d": ("direct", "'Convert a rational number to a decimal' reworded to 'Convert a fraction to a decimal'; same long-division skill."),
    "7.NS.3": ("direct", "Same statement; the note now limits complex fractions to (a/b)/(c/d) with integers."),
    "7.EE.1": ("direct", "Same content: 'Apply properties ... to add, subtract, factor, and expand' reordered as 'Add, subtract, factor, and expand ... by applying the properties'."),
    "7.EE.2": ("direct", "Same idea reworded ('can shed light on the problem' -> 'can reveal and explain'); same 1.05a example."),
    "7.EE.3": ("direct", "Same statement ('real-life' -> 'real-world'); same examples."),
    "7.EE.4": ("direct", "Parent standard; same statement, with a note that variables on both sides are not expected. Printed as the secondary standard of 2017 Q16 (step 3 brief)."),
    "7.EE.4a": ("direct", "Same statement ('specific rational numbers' -> 'rational numbers'); a note on combining like terms was added."),
    "7.EE.4b": ("teacher_decision", "Next Generation adds the ≥ and ≤ inequality forms and graphing on a number line; Common Core had only > and <."),
    "7.G.1": ("direct", "Same statement."),
    "7.G.4": ("teacher_decision", "Next Generation drops 'give an informal derivation of the relationship between circumference and area' and says 'Apply' instead of 'Know'."),
    "7.SP.1": ("former", "Standard removed from Grade 7 (crosswalk: 'STANDARD REMOVED'); NY-7.SP.1 is now a different standard (box plots)."),
    "7.SP.2": ("former", "Standard removed from Grade 7 (crosswalk: 'STANDARD REMOVED')."),
    "7.SP.3": ("teacher_decision", "Next Generation drops 'measuring the difference between the centers by expressing it as a multiple of a measure of variability'."),
    "7.SP.4": ("teacher_decision", "Next Generation extends to 'random samples or populations' and its note limits variability to range and interquartile range."),
    "7.SP.5": ("teacher_decision", "Standard removed from Grade 7 (crosswalk: 'STANDARD REMOVED'); the Grade 6 crosswalk lists a new NY-6.SP.6 with nearly the same wording."),
    "7.SP.6": ("teacher_decision", "Standard removed from Grade 7 (crosswalk: 'STANDARD REMOVED'); the Grade 6 crosswalk lists a new NY-6.SP.7 with nearly the same wording, for simple events."),
    "7.SP.7a": ("teacher_decision", "Standard removed from Grade 7 (crosswalk: 'STANDARD REMOVED'); the Grade 6 crosswalk lists a new NY-6.SP.8a with similar wording, for simple events."),
    "7.SP.7b": ("teacher_decision", "Standard removed from Grade 7 (crosswalk: 'STANDARD REMOVED'); the Grade 6 crosswalk lists a new NY-6.SP.8b with the same wording."),
    "7.SP.8a": ("direct", "Same statement."),
    "7.SP.8b": ("direct", "Same statement; 'tables' became 'sample space tables' and the example became an e.g."),
    "6.SP.2": ("direct", "Same statement with 'quantitative' added before 'data'; notes on choosing and describing displays were added."),
    "6.SP.3": ("direct", "Same statement ('numerical' -> 'quantitative'); a note names the measures of center and the range."),
    "6.SP.4": ("former", "Next Generation drops box plots from the displays (box plots are now NY-7.SP.1)."),
    "6.SP.5c": ("teacher_decision", "Next Generation replaces interquartile range and mean absolute deviation with the range, and adds median/mean/mode in a note."),
}
GRADE3_PREFIX = "3."

# The teacher's decisions on the twelve standards that were "review" in step 3, decided 2026-11-30 and
# sent by the project owner on 2026-12-02. Common Core short code -> Next Generation target.
DECISION_DATE = "2026-11-30"
TEACHER_TARGETS = {
    # same-numbered Next Generation standard
    "7.EE.4b": "NY-7.EE.4b", "7.G.4": "NY-7.G.4", "7.SP.3": "NY-7.SP.3", "7.SP.4": "NY-7.SP.4",
    "6.SP.5c": "NY-6.SP.5c",
    # moved to Grade 6
    "7.SP.5": "NY-6.SP.6", "7.SP.6": "NY-6.SP.7", "7.SP.7a": "NY-6.SP.8a", "7.SP.7b": "NY-6.SP.8b",
}
FORMER_REASON = "former standard: tested before 2023, no longer in Grade 7 (teacher decision)"


def short_code(code):
    """CCSS.Math.Content.7.EE.B.4a / 7.EE,4,a / 7.EE.4a -> 7.EE.4a; NGLS.Math.Content.NY-7.EE.4a -> NY-7.EE.4a."""
    c = code.replace("CCSS.Math.Content.", "").replace("NGLS.Math.Content.", "")
    c = re.sub(r"^(\d\.[A-Z]+)\.[A-D]\.", r"\1.", c)
    c = c.replace(",", ".")
    c = re.sub(r"^(\d\.[A-Z]+\.\d+)\.([a-z])$", r"\1\2", c)
    return c


def ccss_texts(grade):
    """{short code: (text, pdf page)} from the 'NYS P-12 CCLS' column of a NYSED crosswalk."""
    out = {}
    path = os.path.join(RAW, CROSSWALKS[grade])
    with pdfplumber.open(path) as pdf:
        current = None
        for pno, page in enumerate(pdf.pages, 1):
            words = page.extract_words()
            ngls_x = min((w["x0"] for w in words if w["text"].startswith(f"NY-{grade}") or w["text"] == "STANDARD"),
                         default=None)
            codes = [w for w in words if re.fullmatch(rf"{grade}\.[A-Z]+\.\d+[a-z]?", w["text"])]
            if ngls_x is None or not codes:
                if current and ngls_x is None:
                    current = None
                continue
            ccls_x = max(w["x0"] for w in codes if w["x0"] < ngls_x) - 2
            body_top = min((w["bottom"] for w in words if w["text"] == "Cluster"), default=60)
            col = [w for w in words if ccls_x <= w["x0"] < ngls_x - 2 and w["top"] >= body_top
                   and not w["text"].startswith("NYSED")]
            lines = {}
            for w in sorted(col, key=lambda w: (round(w["top"]), w["x0"])):
                key = next((k for k in lines if abs(k - w["top"]) < 3), w["top"])
                lines.setdefault(key, []).append(w["text"])
            for top in sorted(lines):
                t = " ".join(lines[top])
                if t.startswith("NYSED") or t.startswith("NYS P-12"):
                    continue
                m = re.match(rf"^({grade}\.[A-Z]+\.\d+[a-z]?)\s+(.*)$", t)
                if m:
                    current = m.group(1)
                    out[current] = [m.group(2), pno]
                elif current:
                    out[current][0] += " " + t
    return {k: (re.sub(r"\s+", " ", v[0]).strip(), v[1]) for k, v in out.items()}


# Stacked fractions the crosswalk text layer cannot read in order; transcribed from the rendered page.
CCSS_TRANSCRIBED = {
    "7.RP.1": ("Compute unit rates associated with ratios of fractions, including ratios of lengths, areas and "
               "other quantities measured in like or different units. For example, if a person walks ½ mile in "
               "each ¼ hour, compute the unit rate as the complex fraction (½)/(¼) miles per hour, equivalently "
               "2 miles per hour."),
}


def main():
    items = json.load(open(os.path.join(ROOT, "data", "items.json")))
    ops = json.load(open(os.path.join(ROOT, "data", "operational_items.json")))
    standards = {s["code"]: s for s in json.load(open(os.path.join(ROOT, "data", "standards.json")))["standards"]}

    uses = {}
    for name, recs in (("items", items), ("operational_items", ops)):
        for r in recs:
            for c in [r["standard_original"]] + list(r["secondary_standards_original"] or []):
                u = uses.setdefault(c, {"items": 0, "operational_items": 0, "years": set()})
                u[name] += 1
                u["years"].add(r["year"])

    texts = {**ccss_texts(7), **ccss_texts(6)}
    for k, v in CCSS_TRANSCRIBED.items():
        texts[k] = (v, texts[k][1])

    entries = []
    for code in sorted(uses, key=lambda c: (short_code(c), c)):
        s = short_code(code)
        e = {"original_code": code, "short_code": s,
             "framework": "NGLS" if code.startswith("NGLS.") else "CCSS",
             "ngls_code": None, "match_type": None, "reason": None, "note": None, "decision_date": None,
             "same_number_ngls_code": None, "ccss_text": None, "ccss_source_page": None, "ccss_source_pdf_url": None,
             "records": {"items": uses[code]["items"], "operational_items": uses[code]["operational_items"]},
             "years": sorted(uses[code]["years"])}
        if e["framework"] == "NGLS":
            assert s in standards, f"{code}: {s} is not in data/standards.json"
            e.update(ngls_code=s, match_type="same")
        elif s.startswith(GRADE3_PREFIX):
            e.update(match_type="excluded", reason=EXCLUDED_REASON)
        else:
            match, text = DECISIONS[s]
            same_num = "NY-" + s
            e["same_number_ngls_code"] = same_num if same_num in standards else None
            ct, cp = texts[s]
            grade = int(s[0])
            e.update(ccss_text=ct, ccss_source_page=cp, ccss_source_pdf_url=BASE_URL + CROSSWALKS[grade])
            if match == "direct":
                assert same_num in standards, f"{code}: direct needs {same_num} in standards.json"
                e.update(ngls_code=same_num, match_type="direct", note=text)
            elif match == "teacher_decision":
                target = TEACHER_TARGETS[s]
                assert target in standards, f"{code}: teacher_decision needs {target} in standards.json"
                e.update(ngls_code=target, match_type="teacher_decision", decision_date=DECISION_DATE,
                         reason=f"teacher decision {DECISION_DATE}: maps to {target}", note=text)
            elif match == "former":
                e.update(match_type="former", decision_date=DECISION_DATE, reason=FORMER_REASON, note=text)
            else:
                e.update(match_type="review", reason=text)
        entries.append(e)

    assert set(TEACHER_TARGETS) == {k for k, v in DECISIONS.items() if v[0] == "teacher_decision"}
    unused = sorted(set(DECISIONS) - {e["short_code"] for e in entries})
    assert not unused, f"decisions for codes not in the data: {unused}"
    doc = {
        "about": ("One entry per standard code exactly as printed in data/items.json or data/operational_items.json. "
                  "ngls_code is the Next Generation short code the record belongs under, or null. match_type: "
                  "same (already NGLS), direct (same number and the crosswalk shows the same content), "
                  "teacher_decision (a teacher chose ngls_code; see decision_date and note), former (tested before "
                  "2023, no longer in Grade 7; ngls_code null), excluded (Grade 3 codes from the 2023 technical-report "
                  "map, which does not match its test). same_number_ngls_code is the Next Generation code with the "
                  "same number, given for comparison only: it is not an assignment. ccss_text is the 'NYS P-12 "
                  "CCLS' column of the NYSED crosswalk; the crosswalk pages are footed 'Draft'."),
        "sources": [BASE_URL + CROSSWALKS[7], BASE_URL + CROSSWALKS[6],
                    BASE_URL + "nys-next-generation-mathematics-p-12-standards.pdf"],
        "entries": entries,
    }
    with open(OUT, "w") as f:
        json.dump(doc, f, indent=2, ensure_ascii=False)
        f.write("\n")
    print(f"{len(entries)} codes -> {OUT}:", dict(Counter(e["match_type"] for e in entries)))


if __name__ == "__main__":
    main()
