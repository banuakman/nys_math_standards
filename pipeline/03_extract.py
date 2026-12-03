"""Step 2: extract one record per released Grade 7 question (2013-2026) into data/items.json.

Two parsers share one output schema (see make_record):
  - Family A (2013-2015): reads the released-questions PDF item by item. Each item
    carries its own item ID, Key, "Measured CCLS" / "Primary CCLS" line and, in 2015,
    the statewide percent correct or average points (docs/data-decisions.md, decisions 6, 8, 9, 15).
  - Family B (2016-2026): reads the "Map to the Standards" table at the end of the
    released-questions PDF with pdfplumber. Columns are matched by header name, so the
    variants the audit found (Cluster/Domain, Subscore, Secondary, P-value columns)
    are all handled by the same code.

Values are copied as printed. Standard codes are not normalised here (step 3 does that).
Rows that do not parse go to reports/02-unparsed.md with their raw text and page.
Also writes reports/02-extract-log.json (repeat check, administration sentences)
for reports/02-extraction.md.

Usage: python3 -I pipeline/03_extract.py
"""
import json, os, re
from difflib import SequenceMatcher
import pdfplumber

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MANIFEST = os.path.join(ROOT, "data", "manifest.json")
OUT_ITEMS = os.path.join(ROOT, "data", "items.json")
OUT_UNPARSED = os.path.join(ROOT, "reports", "02-unparsed.md")
OUT_LOG = os.path.join(ROOT, "reports", "02-extract-log.json")

COURSE, EXAM_TYPE, GRADE = "grade-7", "grades-3-8", 7
FAMILY_A_YEARS = (2013, 2014, 2015)

CODE_FULL = re.compile(r"(?:CCSS|NGLS)\.Math\.Content\.[A-Za-z0-9.\-]+")
ID_LINE = re.compile(r"^(\d{9}(?:_\d)?)\b(.*)$")
SHORT_CODE = r"\d\.[A-Z]{1,3}[.,][0-9A-Za-z.,]+"  # 7.NS.1d, 7.NS,1,d, 6.SP,4
MONTHS = "January|February|March|April|May|June|July|August|September|October|November|December"

unparsed = []  # dicts: year, page, raw, problem, proposed_fix


def log_unparsed(year, page, raw, problem, fix):
    unparsed.append({"year": year, "page": page, "raw": raw, "problem": problem, "proposed_fix": fix})


def make_record(**kw):
    """The one output schema. Every parser fills this; missing values stay None."""
    rec = {
        "id": None, "course": COURSE, "exam_type": EXAM_TYPE, "grade": GRADE,
        "year": None, "administration": None, "session": None,
        "question_number": None, "item_id": None,
        "question_type": None, "answer_key": None, "points": None,
        "standard_original": None, "standard_framework": None,
        "secondary_standards_original": [],
        "cluster": None, "cluster_label": None, "subscore": None,
        "p_value": None, "p_value_printed": None, "p_value_calculated": False,
        "average_points_earned": None,
        "source_pdf_url": None, "released_pdf_page": None,
        "map_pdf_url": None, "map_page": None,
        "repeat_of": None, "notes": [],
    }
    for k, v in kw.items():
        assert k in rec, k
        rec[k] = v
    return rec


def framework_of(code):
    if code is None:
        return None
    if code.startswith("NGLS."):
        return "NGLS"
    if code.startswith("CCSS.") or re.match(SHORT_CODE, code):
        return "CCSS"  # 2013-2015 print short Common Core codes ("CCLS")
    return None


def to_number(s):
    try:
        return float(s)
    except (TypeError, ValueError):
        return None


def administration_of(pdf):
    """'spring' or a month name, from the 'administered ... in <Month|Spring> <year>' sentence."""
    text = " ".join(" ".join((pdf.pages[i].extract_text() or "").split()) for i in range(min(3, len(pdf.pages))))
    m = re.search(r"administered the [^.]*?tests? in (" + MONTHS + r"|Spring) (\d{4})", text, re.I)
    if m:
        return m.group(1).lower(), m.group(0)
    m = re.search(r"\b(Spring) (\d{4}) RELEASED QUESTIONS", text)  # 2026 prints only the cover line
    if m:
        return "spring", "cover: " + m.group(0)
    return None, None


# ---------------------------------------------------------------- Family A (2013-2015)

def parse_family_a(entry, year, admin):
    """Walk the released PDF line by line. An item starts at a line holding a 9-digit item ID."""
    path = os.path.join(ROOT, entry["local_file"])
    url = entry["source_url"]
    lines = []
    with pdfplumber.open(path) as pdf:
        for pno, page in enumerate(pdf.pages, 1):
            for ln in (page.extract_text() or "").splitlines():
                lines.append((pno, ln.strip()))
    items, cur = [], None
    for pno, ln in lines:
        m = ID_LINE.match(ln)
        if m:
            cur = {"item_id": m.group(1), "id_tail": m.group(2).strip(), "page": pno, "lines": []}
            items.append(cur)
            continue
        if cur is not None:
            cur["lines"].append((pno, ln))

    records = []
    for it in items:
        notes = []
        if it["id_tail"]:
            notes.append(f'The item ID line prints as "{it["item_id"]} {it["id_tail"]}"; the trailing text is not part of the ID.')
        key = std_line = std_page = std_label = sec_line = pct = avg = None
        score_out_of = set()
        text_lines = []
        for pno, ln in it["lines"]:
            if key is None and (m := re.match(r"^Key:\s*([A-D])\s*$", ln)):
                key = m.group(1)
            elif std_line is None and (m := re.match(r"^(Measured CCLS|Primary CCLS|Measured):?\s*(.+)$", ln)):
                std_label, std_line, std_page = m.group(1), m.group(2).strip(), pno
            elif sec_line is None and (m := re.match(r"^Secondary CCLS:\s*(.+)$", ln)):
                sec_line = m.group(1).strip()
            elif pct is None and (m := re.match(r"^Percentage of Students Statewide Who Answered Correctly:\s*(\d+%)\s*$", ln)):
                pct = m.group(1)
            elif avg is None and (m := re.match(r"^Statewide Average Points Earned:\s*([\d.]+) out of (\d+)\s*$", ln)):
                avg = (m.group(1), int(m.group(2)))
            for m in re.finditer(r"out of (\d+) points", ln):
                score_out_of.add(int(m.group(1)))
            if key is None and std_line is None:
                text_lines.append(ln)

        raw = f'{it["item_id"]} (page {it["page"]}) key={key} standard_line={std_line!r} secondary={sec_line!r} pct={pct} avg={avg} score_points={sorted(score_out_of)}'
        if std_line is None:
            log_unparsed(year, it["page"], raw, "No standard line found for this item.",
                         "Read the standard from the PDF page by hand and add it as an override.")
            continue
        if std_label == "Measured":
            notes.append(f'The standard line prints as "Measured {std_line}" with "CCLS:" missing (page {std_page}).')

        # primary + secondary from the printed standard line
        codes = re.findall(SHORT_CODE, std_line)
        if not codes or not re.fullmatch(r"\s*" + r"\s*;\s*".join([re.escape(c) for c in codes]) + r"\s*", std_line):
            log_unparsed(year, std_page, raw, f'Standard line "{std_line}" is not one code or "code; code".',
                         "Decide which code is primary and add it as an override.")
            continue
        primary, secondary = codes[0], codes[1:]
        if secondary:
            notes.append(f'Standard line printed as "{std_label}: {std_line}"; the first code is stored as primary and the rest as secondary (decision 9).')
        if sec_line is not None:
            sec_codes = re.findall(SHORT_CODE, sec_line)
            if sec_line == "None":
                pass
            elif sec_codes and re.fullmatch(r"\s*" + r"\s*[;,]?\s*".join(map(re.escape, sec_codes)) + r"\s*", sec_line):
                secondary += sec_codes
            else:
                log_unparsed(year, std_page, raw, f'Secondary CCLS line "{sec_line}" is not a list of codes.',
                             "Read the secondary standard by hand and add it as an override.")
                continue

        # question type: multiple choice has an answer-suffixed ID and a Key line
        is_mc = key is not None
        has_suffix = "_" in it["item_id"]
        if is_mc != has_suffix:
            log_unparsed(year, it["page"], raw, "Key line and item ID suffix disagree on the question type.",
                         "Check the item by hand.")
            continue
        if is_mc:
            qtype, points = "multiple_choice", 1
            notes.append("Points are not printed per item in the released PDF; 1 is taken from the item map, where every multiple-choice row is worth 1 point.")
        else:
            qtype = "constructed_response"
            pts_sources = set(score_out_of) | ({avg[1]} if avg else set())
            if len(pts_sources) != 1:
                log_unparsed(year, it["page"], raw, f"Points possible unclear: {sorted(pts_sources)}.",
                             "Read the points from the rubric by hand.")
                continue
            points = pts_sources.pop()

        p_value = p_printed = avg_pts = None
        p_calc = False
        if pct:
            p_value, p_printed = round(int(pct[:-1]) / 100, 2), pct
        if avg:
            avg_pts = float(avg[0])
            if not is_mc:
                p_value, p_calc = round(avg_pts / points, 4), True
                notes.append(f"p_value calculated as average points earned ÷ points possible ({avg[0]} ÷ {points}); the PDF prints only the average (decision 15).")
        if year in (2013, 2014):
            notes.append("No statewide percent correct or average points is printed for this year.")

        rec = make_record(
            id=f"{COURSE}-{year}-item-{it['item_id']}", year=year, administration=admin,
            item_id=it["item_id"], question_type=qtype, answer_key=key, points=points,
            standard_original=primary, standard_framework=framework_of(primary),
            secondary_standards_original=secondary,
            p_value=p_value, p_value_printed=p_printed, p_value_calculated=p_calc,
            average_points_earned=avg_pts,
            source_pdf_url=url, released_pdf_page=it["page"], map_pdf_url=url, map_page=std_page,
            notes=notes + ["Session is not printed in the released PDF.",
                           "No cluster or subscore is printed per item in the released PDF."],
        )
        rec["_text"] = " ".join(text_lines)
        records.append(rec)
    return records


# ---------------------------------------------------------------- Family B (2016-2026)

def clean(c):
    return None if c is None else " ".join(c.split())


def join_wrapped_code(c):
    """A code cell wrapped over two lines ('CCSS.Math.Content.7.\\nEE.B.4') rejoins without a space."""
    if c is None:
        return None
    return re.sub(r"(?<=[.\-])\s+(?=[A-Za-z0-9])", "", c.strip())


def header_columns(table, hdr_i):
    """Column names by position. Two-level headers: the lower row's name wins where it has one."""
    h0 = table[hdr_i]
    sub = table[hdr_i + 1] if hdr_i + 1 < len(table) and any(c and re.search(r"P-Value|Average", c) for c in table[hdr_i + 1]) else None
    cols = []
    for i, c in enumerate(h0):
        name = clean(sub[i]) if sub and i < len(sub) and sub[i] else clean(c)
        if name and re.search(r"\bQuestion$", name):
            name = "Question"  # 2017 header bleeds 'rade 7' into the cell
        cols.append(name)
    return cols, (hdr_i + 2 if sub else hdr_i + 1)


def find_col(cols, *patterns):
    for i, c in enumerate(cols):
        if c and any(re.search(p, c) for p in patterns):
            return i
    return None


def parse_family_b(entry, year, admin):
    path = os.path.join(ROOT, entry["local_file"])
    url = entry["source_url"]
    records = []
    with pdfplumber.open(path) as pdf:
        pages = []
        for i, p in enumerate(pdf.pages):
            t = p.extract_text() or ""
            if "Map to the Standards" in t or (pages and pages[-1] == i and CODE_FULL.search(t)):
                pages.append(i + 1)
        cols = None
        section = None
        for pno in pages:
            for table in pdf.pages[pno - 1].extract_tables():
                hdr_i = next((i for i, r in enumerate(table) if any(c and re.search(r"\bQuestion\b", c) for c in r)), None)
                if hdr_i is not None:
                    cols, start = header_columns(table, hdr_i)
                elif cols is not None:
                    start = 0  # continuation page: reuse the previous page's columns
                else:
                    continue
                ci = {
                    "q": find_col(cols, r"^Question$"), "type": find_col(cols, r"^Type$"),
                    "key": find_col(cols, r"^Key$"), "points": find_col(cols, r"^Points$"),
                    "std": find_col(cols, r"^Standards?$"), "cluster": find_col(cols, r"^(Cluster|Domain)$"),
                    "sub": find_col(cols, r"^Subscore$"), "sec": find_col(cols, r"^Secondary"),
                    "mcpv": find_col(cols, r"^Percentage of Students"), "avg": find_col(cols, r"^Average Points"),
                    "crpv": find_col(cols, r"^P-Value \(Average"),
                }
                for r in table[start:]:
                    first = clean(r[0]) if r else None
                    if first and re.fullmatch(r"(Session|Book) \d( continued)?", first) and not any(clean(c) for c in r[1:]):
                        section = re.sub(r" continued$", "", first)
                        continue
                    if not first or not re.fullmatch(r"\d{1,2}", first):
                        if any(clean(c) for c in r):
                            log_unparsed(year, pno, " | ".join(clean(c) or "" for c in r),
                                         "Row in the map table does not start with a question number.",
                                         "Check whether this is a header fragment (ignore) or a broken row (add by hand).")
                        continue
                    rec = build_b_record(r, cols, ci, year, admin, section, url, pno)
                    if rec is not None:
                        records.append(rec)
    return records


def build_b_record(r, cols, ci, year, admin, section, url, pno):
    raw = " | ".join(clean(c) or "" for c in r)
    if len(r) != len(cols):
        log_unparsed(year, pno, raw, f"Row has {len(r)} cells; the header has {len(cols)}.",
                     "Align the cells by hand and add the row as an override.")
        return None
    cell = lambda k: (clean(r[ci[k]]) or None) if ci[k] is not None else None
    notes = []
    q = int(clean(r[ci["q"]]))
    typ = cell("type")
    if typ == "Multiple Choice":
        qtype = "multiple_choice"
    elif typ == "Constructed Response":
        qtype = "constructed_response"
    else:
        log_unparsed(year, pno, raw, f'Unknown question type "{typ}".', "Set the type by hand.")
        return None
    if r[ci["type"]] and "\n" in r[ci["type"]]:
        notes.append("Type cell wraps over two lines in the PDF.")

    key_raw = cell("key")
    key = None
    if qtype == "multiple_choice":
        if not (key_raw and re.fullmatch(r"[A-D]", key_raw)):
            log_unparsed(year, pno, raw, f'Multiple-choice key "{key_raw}" is not a letter A-D.', "Read the key by hand.")
            return None
        key = key_raw
    elif key_raw:
        notes.append(f'Key printed as "{key_raw}" for this constructed-response question.')

    points_raw = cell("points")
    if not (points_raw and re.fullmatch(r"\d", points_raw)):
        log_unparsed(year, pno, raw, f'Points "{points_raw}" is not a whole number.', "Read the points by hand.")
        return None
    points = int(points_raw)

    std_cell_raw = r[ci["std"]] if ci["std"] is not None else None
    std = join_wrapped_code(std_cell_raw)
    if not (std and CODE_FULL.fullmatch(std)):
        log_unparsed(year, pno, raw, f'Standard cell "{std_cell_raw}" is not exactly one code.', "Read the standard by hand.")
        return None
    if std_cell_raw and "\n" in std_cell_raw.strip():
        notes.append("Standard cell wraps over two lines in the PDF; joined without a space.")

    secondary = []
    if ci["sec"] is not None and r[ci["sec"]] and r[ci["sec"]].strip():
        sec_raw = r[ci["sec"]]
        joined = join_wrapped_code(sec_raw.replace("\n", " ").replace(" CCSS", "\nCCSS").replace(" NGLS", "\nNGLS"))
        parts = [join_wrapped_code(p) for p in re.split(r"[\n;,]+|\s+(?=(?:CCSS|NGLS)\.)", joined) if p.strip()]
        if not all(CODE_FULL.fullmatch(p) for p in parts):
            log_unparsed(year, pno, raw, f'Secondary Standard(s) cell "{sec_raw}" did not split into codes.',
                         "Split the cell by hand and add the codes as an override.")
            return None
        secondary = parts
        if "\n" in sec_raw.strip():
            notes.append(f'Secondary Standard(s) cell spans more than one line in the PDF: "{sec_raw.strip()}".'.replace("\n", " / "))

    cluster = cell("cluster")
    cluster_label = cols[ci["cluster"]] if ci["cluster"] is not None else None
    subscore = None
    if ci["sub"] is not None:
        subscore = cell("sub")
        if subscore is None:
            notes.append(f'Subscore is blank: the subscore is not reported for the {cluster} domain.')

    p_value = p_printed = avg = None
    if qtype == "multiple_choice" and ci["mcpv"] is not None:
        p_printed = cell("mcpv")
    if qtype == "constructed_response":
        if ci["crpv"] is not None:
            p_printed = cell("crpv")
        if ci["avg"] is not None and cell("avg") is not None:
            avg = to_number(cell("avg"))
            if avg is None:
                log_unparsed(year, pno, raw, f'Average Points Earned "{cell("avg")}" is not a number.', "Read it by hand.")
                return None
    if p_printed is not None:
        p_value = to_number(p_printed)
        if p_value is None:
            log_unparsed(year, pno, raw, f'P-value "{p_printed}" is not a number.', "Read it by hand.")
            return None
    if ci["mcpv"] is None and ci["crpv"] is None:
        notes.append("This year's map has no P-value columns.")

    session = None
    if section and section.startswith("Session"):
        session = int(section.split()[1])
    elif section:
        notes.append(f'Listed under "{section}" in the map; books are not sessions, so session is null.')

    return make_record(
        id=f"{COURSE}-{year}-q{q}", year=year, administration=admin, session=session,
        question_number=q, question_type=qtype, answer_key=key, points=points,
        standard_original=std, standard_framework=framework_of(std), secondary_standards_original=secondary,
        cluster=cluster, cluster_label=cluster_label, subscore=subscore,
        p_value=p_value, p_value_printed=p_printed, average_points_earned=avg,
        source_pdf_url=url, map_pdf_url=url, map_page=pno, notes=notes,
    )


# ---------------------------------------------------------------- question text (for the 2021 repeat check)

FOOTER = re.compile(r"^(GO ON|STOP|(Session|Book) \d Page \d+|Page \d+ (Session|Book) \d|Page \d+|\d+)$")


def question_texts(path):
    """{question_number: (page, text)} from the text layer. A question number is a 1-2 digit word
    at the left margin in the 13pt heading font. Pages without a text layer yield nothing."""
    out = {}
    with pdfplumber.open(path) as pdf:
        for pno, page in enumerate(pdf.pages, 1):
            if "Map to the Standards" in (page.extract_text() or ""):
                break
            # build headings from the large left-margin digits only, so a small digit printed
            # right next to a question number (e.g. a fraction) cannot merge into it
            big = sorted((c for c in page.chars if c["size"] >= 12.5 and c["x0"] < 75 and c["text"].isdigit()),
                         key=lambda c: (round(c["top"]), c["x0"]))
            heads = []
            for c in big:
                if heads and abs(heads[-1]["top"] - c["top"]) < 2 and c["x0"] - heads[-1]["x1"] < 3:
                    heads[-1]["text"] += c["text"]
                    heads[-1]["x1"] = c["x1"]
                else:
                    heads.append({"text": c["text"], "top": c["top"], "x0": c["x0"], "x1": c["x1"]})
            heads = [h for h in heads if h["x0"] < 65 and len(h["text"]) <= 2]
            heads.sort(key=lambda w: w["top"])
            for i, h in enumerate(heads):
                top = h["top"] - 2
                bottom = heads[i + 1]["top"] - 2 if i + 1 < len(heads) else page.height
                region = page.crop((0, top, page.width, bottom))
                lines = [ln.strip() for ln in (region.extract_text() or "").splitlines()]
                lines = [ln for ln in lines if ln and not FOOTER.match(ln)]
                text = " ".join(lines)
                text = re.sub(r"^" + h["text"] + r"\b", "", text).strip()
                out.setdefault(int(h["text"]), (pno, text))
    return out


def norm_text(t):
    return re.sub(r"[^a-z0-9]+", "", (t or "").lower())


MIN_TEXT = 80  # normalised characters; shorter stems (math in images) are too generic to match on


def text_contained(a, b):
    """True when the whole shorter question text appears unbroken inside the longer one.
    This absorbs page-layout noise (a neighbouring question's first line, a footer) but
    never accepts a different wording. Short texts never match this way."""
    if not a or not b:
        return False
    short, long_ = sorted((a, b), key=len)
    return len(short) >= MIN_TEXT and short in long_


def short_code(code):
    """Comparison key only (not stored): CCSS.Math.Content.7.EE.B.4a / 7.EE,4,a -> 7.EE.4a."""
    c = code.replace("CCSS.Math.Content.", "")
    c = re.sub(r"^(\d\.[A-Z]+)\.[A-D]\.", r"\1.", c)
    c = c.replace(",", ".")
    c = re.sub(r"^(\d\.[A-Z]+\.\d+)\.([a-z])$", r"\1\2", c)
    return c


# 2021 repeats confirmed by a person comparing rendered page images (step 3, 2026-11-30). The text layer
# cannot confirm these (image-only pages or stems under 80 characters). Each pair was checked for the same
# wording, numbers, figure and answer choices; pages are released-PDF page numbers (2021 -> 2019).
VISUAL_REPEATS = {
    "grade-7-2021-q1": ("grade-7-2019-q1", 9, 8),
    "grade-7-2021-q2": ("grade-7-2019-q2", 9, 8),
    "grade-7-2021-q3": ("grade-7-2019-q3", 9, 8),
    "grade-7-2021-q7": ("grade-7-2019-q9", 11, 10),
    "grade-7-2021-q8": ("grade-7-2019-q10", 12, 10),
    "grade-7-2021-q16": ("grade-7-2019-q20", 16, 13),
    "grade-7-2021-q21": ("grade-7-2019-q28", 19, 14),
}
# Compared visually and found to be different questions: left unlinked.
VISUAL_NOT_REPEATS = {
    "grade-7-2021-q14": "a sofa discount and sales-tax question; 2019 Q3 is a lunch tip question (2021 page 15, 2019 page 8)",
}


def check_2021_repeats(records, files):
    by_year = {}
    for r in records:
        by_year.setdefault(r["year"], []).append(r)
    texts = {}
    for y in sorted(y for y in by_year if y <= 2021):
        if y in FAMILY_A_YEARS:
            texts[y] = {r["id"]: (r["released_pdf_page"], r.get("_text", "")) for r in by_year[y]}
        else:
            entry = next(f for f in files if f["year"] == y and f["document_type"] == "released_questions")
            qt = question_texts(os.path.join(ROOT, entry["local_file"]))
            texts[y] = {f"{COURSE}-{y}-q{q}": v for q, v in qt.items()}
    log = []
    for r in by_year.get(2021, []):
        own_page, own_text = texts[2021].get(r["id"], (None, ""))
        entry = {"id": r["id"], "key": r["answer_key"], "standard": r["standard_original"],
                 "text_available": bool(norm_text(own_text)), "candidates": [], "repeat_of": None}
        for y in sorted(texts):
            if y >= 2021:
                continue
            for e in by_year[y]:
                if e["answer_key"] != r["answer_key"] or short_code(e["standard_original"]) != short_code(r["standard_original"]):
                    continue
                e_page, e_text = texts[y].get(e["id"], (None, ""))
                a, b = norm_text(own_text), norm_text(e_text)
                ratio = round(SequenceMatcher(None, a, b).ratio(), 3) if a and b else None
                cand = {"id": e["id"], "page": e_page, "text_available": bool(b), "text_similarity": ratio,
                        "text_exact_match": bool(a and b and a == b and len(a) >= MIN_TEXT), "text_length": [len(a), len(b)], "text_contained": text_contained(a, b)}
                cand["text_match"] = cand["text_exact_match"] or cand["text_contained"]
                if cand["text_match"] or (ratio or 0) >= 0.6 or not (a and b):
                    entry["candidates"].append(cand)
        exact = [c for c in entry["candidates"] if c["text_match"]]
        if len(exact) == 1:
            r["repeat_of"] = entry["repeat_of"] = exact[0]["id"]
            how = "identical" if exact[0]["text_exact_match"] else "the same apart from text from the neighbouring question or page"
            r["notes"].append(f'Same key and standard as {exact[0]["id"]}, and the question text is {how} (decision 7).')
        elif len(exact) > 1:
            entry["problem"] = "more than one exact match; repeat_of left null"
        if entry["repeat_of"] is None and r["id"] in VISUAL_REPEATS:
            target, p21, p_earlier = VISUAL_REPEATS[r["id"]]
            assert any(c["id"] == target for c in entry["candidates"]), (r["id"], target)
            r["repeat_of"] = entry["repeat_of"] = target
            entry["linked_by"] = "visual comparison"
            entry["pages"] = [p21, p_earlier]
            r["notes"].append(f"Same key and standard as {target}; the link was made by visual comparison of the "
                              f"rendered pages (2021 page {p21}, 2019 page {p_earlier}): same wording, numbers, "
                              "figure and answer choices (decision 7).")
        elif r["id"] in VISUAL_NOT_REPEATS:
            entry["visual_check"] = "different question: " + VISUAL_NOT_REPEATS[r["id"]]
        log.append(entry)
    return log


# ---------------------------------------------------------------- main

def main():
    files = json.load(open(MANIFEST))["files"]
    years = sorted({f["year"] for f in files if f["document_type"] == "released_questions"})
    records, admin_log = [], {}
    for y in years:
        entry = next(f for f in files if f["year"] == y and f["document_type"] == "released_questions")
        with pdfplumber.open(os.path.join(ROOT, entry["local_file"])) as pdf:
            admin, sentence = administration_of(pdf)
        admin_log[y] = sentence
        if admin is None:
            log_unparsed(y, 1, "(no administration sentence found)", "Administration month not found.", "Set by hand.")
        parser = parse_family_a if y in FAMILY_A_YEARS else parse_family_b
        records += parser(entry, y, admin)

    repeat_log = check_2021_repeats(records, files)
    for r in records:
        r.pop("_text", None)
        r["notes"] = " ".join(r["notes"]) or None

    with open(OUT_ITEMS, "w") as fh:
        json.dump(records, fh, indent=1, ensure_ascii=False)
        fh.write("\n")
    with open(OUT_LOG, "w") as fh:
        json.dump({"administration_sentences": admin_log, "repeats_2021": repeat_log}, fh, indent=1, ensure_ascii=False)
        fh.write("\n")
    with open(OUT_UNPARSED, "w") as fh:
        fh.write("# 02 · Unparsed rows\n\nRows the step 2 extractor (`pipeline/03_extract.py`) could not parse cleanly. "
                 "Each row waits for a decision; nothing here is in `data/items.json`.\n\n")
        if not unparsed:
            fh.write("**None.** Every map row and every 2013–2015 released item parsed cleanly.\n")
        for u in unparsed:
            fh.write(f"## {u['year']}, page {u['page']}\n\n- Raw: `{u['raw']}`\n- Problem: {u['problem']}\n"
                     f"- Proposed fix (waiting for a decision): {u['proposed_fix']}\n\n")
    print(f"{len(records)} records, {len(unparsed)} unparsed rows")


if __name__ == "__main__":
    main()
