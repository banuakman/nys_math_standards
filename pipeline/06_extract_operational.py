"""Step 2b-2: extract every row of the Grade 7 Mathematics operational item maps into
data/operational_items.json.

Sources (CLAUDE.md, step 2b brief):
  - 2013-2015: the separate item map PDFs already in data/raw (whole test, 58 rows each).
  - 2016-2025: Table G11 (B.11 in 2021) "Mathematics Grade 7 Operational Item Map" in
    the yearly Grades 3-8 technical report (data/raw/technical-reports/).
  - 2026: no technical report exists yet, so there are no rows.

Values are copied as printed. The only clean-up is rejoining a standard code that the PDF
wrapped over two lines (codes never contain spaces) and collapsing runs of whitespace.
question_type is also given as a code (multiple_choice / constructed_response) so it can be
compared with data/items.json; the printed text is kept in question_type_printed.

2021 and 2023 maps do not match the tests they describe (see reports/02b-operational-counts.md).
Their rows are extracted as printed and carry map_matches_test = false (decision: Banu,
2026-11-30, "Extract as printed, flag them").

Table rows come from pdfplumber. Every question number found in the text layer must have a
table row; a number the table extraction dropped (2023 Q6) is rebuilt from the text layer and
noted. Anything that still does not parse stops the script.

Usage: python3 -I pipeline/06_extract_operational.py
"""
import json, os, re, sys

import pdfplumber

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MANIFEST = os.path.join(ROOT, "data", "manifest.json")
OUT = os.path.join(ROOT, "data", "operational_items.json")

COURSE, EXAM_TYPE, GRADE = "grade-7", "grades-3-8", 7

# year -> (pdf pages holding the Grade 7 table, table label). Pages are 1-based PDF pages.
TECH_REPORT_PAGES = {
    2016: ((167, 169), "Table G11"),
    2017: ((169, 170), "Table G11"),
    2018: ((168, 169), "Table G11"),
    2019: ((170, 172), "Table G11"),
    2021: ((56, 58), "Table B.11"),
    2022: ((164, 166), "Table G11"),
    2023: ((163, 166), "Table G11"),
    2024: ((149, 151), "Table G11"),
    2025: ((147, 148), "Table G11"),
}
ITEM_MAP_YEARS = (2013, 2014, 2015)

MISMATCH_NOTES = {
    2021: "Map does not match the 2021 test: it lists 41 questions in Sessions 1 and 2, but the "
          "2021 test was Session 1 only with 26 multiple-choice questions, all released. Every "
          "row equals the 2019 map row in the same position (type, points, standard, cluster, "
          "subscore), numbered 1-41 instead of 2019's question numbers.",
    2023: "Map does not match the 2023 test: rows 33-38 carry Grade 3 Common Core codes, and the "
          "Grade 7 standards that the released 2023 map gives for Q33-38 appear here on rows 39-44 "
          "(Session 2 looks shifted by six rows).",
}
SUBSCORE_BLANK_NOTE = "Subscore is blank in the map for this domain."

TYPE_CODES = {"MC": "multiple_choice", "Multiple Choice": "multiple_choice",
              "CR": "constructed_response", "Constructed Response": "constructed_response"}
CODE_RE = re.compile(r"^(?:CCSS|NGLS)\.Math\.Content\.\S+$")


def clean(c):
    return None if c is None else " ".join(c.split())


def join_code(c):
    """Standard codes contain no spaces; a space inside one comes from a line wrap."""
    if c is None or c.strip() == "":
        return None
    return re.sub(r"\s+", "", c)


def title_top(words, grade):
    for i in range(len(words) - 2):
        if (words[i]["text"] == "Grade" and words[i + 1]["text"] == str(grade)
                and words[i + 2]["text"] == "Operational"):
            return words[i]["top"]
    return None


def normalise_row(row, triplets):
    """2015 item map and 2024-2025 maps spread each column over 3 cells; collapse them."""
    if triplets:
        out = []
        for k in range(0, len(row), 3):
            vals = [c for c in row[k:k + 3] if c not in (None, "")]
            out.append(vals[0] if vals else "")
        return out
    return ["" if c is None else c for c in row]


def table_rows(page, top, bottom):
    """Rows of every table between top and bottom, header-mapped. Yields dicts and section labels."""
    crop = page.crop((0, top, page.width, bottom))
    for table in crop.extract_tables():
        hdr_i = next((i for i, r in enumerate(table)
                      if any(c and clean(c) == "Type" for c in r) and any(c and clean(c) == "Points" for c in r)), None)
        if hdr_i is None:
            raise SystemExit(f"page {page.page_number}: table without a header row: {table[:3]}")
        raw_hdr = table[hdr_i]
        triplets = len(raw_hdr) > 6 and len(raw_hdr) % 3 == 0 and not (raw_hdr[0] or "").strip()
        hdr = [clean(c) or "" for c in normalise_row(raw_hdr, triplets)]
        for r in table[hdr_i + 1:]:
            cells = [clean(c) or "" for c in normalise_row(r, triplets)]
            if not any(cells):
                continue
            if re.match(r"^(Book|Session) \d$", cells[0]) and not any(cells[1:]):
                yield ("section", cells[0])
                continue
            yield ("row", dict(zip(hdr, cells)), hdr)


def text_numbers(text_lines):
    """Question numbers that start a row in the text layer."""
    nums = []
    for ln in text_lines:
        m = re.match(r"^(\d{1,2}) (MC|CR|Multiple Choice|Constructed|\d)\b", ln)
        if m:
            nums.append(int(m.group(1)))
    return nums


def rebuild_from_text(qn, lines, year):
    """Rebuild a row the table extraction dropped. Layout seen in 2023: the code wraps onto the
    line before ('NGLS.Math.Content.NY-') and after ('7.EE.4a') the numbered line."""
    for i, ln in enumerate(lines):
        m = re.match(rf"^{qn} (?:(Multiple Choice|Constructed Response|MC|CR) )?(\d)(?: (.*))?$", ln)
        if not m or i == 0 or i + 1 >= len(lines):
            continue
        before, after = lines[i - 1].strip(), lines[i + 1].strip().split()
        type_printed = m.group(1)
        if type_printed is None:
            # 'Constructed' wraps onto the line above and 'Response' onto the line below
            if not (before.startswith("Constructed ") and after[:1] == ["Response"]):
                continue
            type_printed = "Constructed Response"
            before, after = before[len("Constructed "):], after[1:]
        if not (before.endswith("-") or before.endswith(".")) or not after:
            continue
        code = before + after[0]
        if len(after) > 1 or not m.group(3):
            return None  # cluster text also wrapped; not rebuilt automatically
        rest = m.group(3).strip()
        half = rest.split(" ")
        n = len(half)
        if n % 2 == 0 and half[: n // 2] == half[n // 2:]:
            cluster = subscore = " ".join(half[: n // 2])
        else:
            return None
        return {"type": type_printed, "points": m.group(2), "standard": code,
                "cluster": cluster, "subscore": subscore}
    return None


def make(year, qn, type_printed, points, code, cluster, subscore, url, page, table_label,
         session, secondary=None, notes=None):
    notes = list(notes or [])
    if year in MISMATCH_NOTES:
        notes.append(MISMATCH_NOTES[year])
    if subscore is None and cluster is not None and year >= 2019:
        notes.append(SUBSCORE_BLANK_NOTE)
    return {
        "id": f"{COURSE}-{year}-op-q{qn}",
        "course": COURSE, "exam_type": EXAM_TYPE, "grade": GRADE, "year": year,
        "session_printed": session,
        "question_number": qn,
        "question_type": TYPE_CODES[type_printed],
        "question_type_printed": type_printed,
        "points": int(points),
        "standard_original": code,
        "secondary_standards_original": secondary or [],
        "cluster": cluster, "subscore": subscore,
        "map_matches_test": year not in MISMATCH_NOTES,
        "source_table": table_label,
        "source_pdf_url": url, "source_page": page,
        "notes": " ".join(notes) if notes else None,
    }


def col(d, *names):
    for n in names:
        if n in d:
            return d[n]
    return None


def extract(year, path, url, pages, table_label):
    records, problems = [], []
    session = None
    text_lines_all = []
    with pdfplumber.open(path) as pdf:
        for pno in range(pages[0], pages[1] + 1):
            page = pdf.pages[pno - 1]
            words = page.extract_words()
            if table_label.startswith("Table"):
                top = title_top(words, 7)
                top = top if top is not None else 0
                if pno == pages[0] and title_top(words, 7) is None:
                    raise SystemExit(f"{year}: no Grade 7 title on page {pno}")
                bottom = title_top(words, 8) or page.height
            else:
                top, bottom = 0, page.height
            crop_text = page.crop((0, top, page.width, bottom)).extract_text() or ""
            lines = crop_text.splitlines()
            text_lines_all.append((pno, lines))
            for kind, *rest in table_rows(page, top, bottom):
                if kind == "section":
                    session = rest[0]
                    continue
                d, hdr = rest
                qn_s = col(d, "Question", "Item")
                if not qn_s or not qn_s.isdigit():
                    problems.append((pno, d))
                    continue
                code_cell = col(d, "Standard", "Standards")
                if code_cell and len(re.findall(r"Math\.Content", code_cell)) > 1:
                    problems.append((pno, d))
                    continue
                code = join_code(code_cell)
                sec = join_code(col(d, "Secondary Standard(s)"))
                cluster = col(d, "Cluster") or None
                subscore = col(d, "Subscore", "Subscore Category") or None
                t = col(d, "Type")
                if t not in TYPE_CODES or not (col(d, "Points") or "").isdigit() or not code or not CODE_RE.match(code):
                    problems.append((pno, d))
                    continue
                records.append(make(year, int(qn_s), t, d["Points"], code, cluster, subscore, url, pno,
                                    table_label, session, [sec] if sec else []))
    # every numbered text row must have a table row
    have = {r["question_number"] for r in records}
    for pno, lines in text_lines_all:
        for qn in text_numbers(lines):
            if qn in have:
                continue
            rb = rebuild_from_text(qn, lines, year)
            if rb is None:
                problems.append((pno, f"question {qn} in text layer, not in table"))
                continue
            # session: the last section label printed above this row on the page
            records.append(make(year, qn, rb["type"], rb["points"], rb["standard"], rb["cluster"],
                                rb["subscore"], url, pno, table_label, session_of(qn, records),
                                notes=["Rebuilt from the PDF text layer: table extraction dropped this row "
                                       "(last row on its page; standard code wrapped over two lines)."]))
            have.add(qn)
    records.sort(key=lambda r: r["question_number"])
    if len({r["question_number"] for r in records}) != len(records):
        problems.append((None, "duplicate question numbers"))
    return records, problems


def session_of(qn, records):
    """Session label of the nearest earlier question in the same map."""
    earlier = [r for r in records if r["question_number"] < qn]
    return max(earlier, key=lambda r: r["question_number"])["session_printed"] if earlier else None


def main():
    with open(MANIFEST) as f:
        files = json.load(f)["files"]
    by = {}
    for e in files:
        if e.get("local_file"):
            by[(e["year"], e["document_type"])] = e
    out, all_problems = [], []
    for year in list(ITEM_MAP_YEARS) + sorted(TECH_REPORT_PAGES):
        if year in ITEM_MAP_YEARS:
            e = by[(year, "item_map")]
            path = os.path.join(ROOT, e["local_file"])
            with pdfplumber.open(path) as pdf:
                pages = (1, len(pdf.pages))
            label = "Item map"
        else:
            e = by[(year, "technical_report")]
            path = os.path.join(ROOT, e["local_file"])
            pages, label = TECH_REPORT_PAGES[year]
        recs, problems = extract(year, path, e["source_url"], pages, label)
        print(f"{year}: {len(recs)} rows, pages {pages[0]}-{pages[1]}, problems {len(problems)}")
        out += recs
        all_problems += [(year,) + p for p in problems]
    if all_problems:
        for p in all_problems:
            print("PROBLEM", p)
        sys.exit("unparsed rows; nothing written")
    with open(OUT, "w") as f:
        json.dump(out, f, indent=1, ensure_ascii=False)
        f.write("\n")
    print(f"wrote {len(out)} records to data/operational_items.json")


if __name__ == "__main__":
    main()
