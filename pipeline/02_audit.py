"""Step 1b: audit the map-to-the-standards table in each year's Grade 7 PDFs.

This is an inspection tool, not the item extractor: it reads each map two ways
(pdfplumber table extraction and plain text extraction), compares them, and writes
facts about the layout to reports/01-audit-data.json for reports/01-audit.md.

Usage: python3 -I pipeline/02_audit.py
"""
import json, os, re
from collections import Counter
import pdfplumber

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MANIFEST = os.path.join(ROOT, "data", "manifest.json")
OUT = os.path.join(ROOT, "reports", "01-audit-data.json")

CODE = re.compile(r"(?:CCSS|NGLS)\.Math\.Content\.[A-Za-z0-9.\-]+")
DEC = re.compile(r"^(?:0?\.\d+|1\.0+|0|1)$")
ROW_TXT = re.compile(r"^(\d{1,2})\s+(.*)$")


def map_source(files, year):
    """2013-2015: separate item map PDF. Later years: released questions PDF."""
    by_type = {f["document_type"]: f for f in files if f["year"] == year and f.get("local_file")}
    return by_type.get("item_map") or by_type.get("released_questions")


def find_map_pages(pdf):
    """Title page(s) plus continuation pages that follow it and still hold standard codes."""
    texts = [p.extract_text() or "" for p in pdf.pages]
    pages = []
    for i, t in enumerate(texts):
        if "Map to the Standards" in t or (pages and pages[-1] == i and CODE.search(t)):
            pages.append(i + 1)
    return pages


def clean(c):
    return None if c is None else " ".join(c.split())


def table_rows(page, inherited_cols=None):
    """Return (columns, data rows as dicts, anomalies) from pdfplumber tables on one page.
    A continuation page with no header row reuses the previous page's columns."""
    cols, rows, anomalies = None, [], []
    for t in page.extract_tables():
        hdr_i = next((i for i, r in enumerate(t) if any(c and re.search(r"\bQuestion\b", c) for c in r)), None)
        if hdr_i is None and inherited_cols:
            for r in t:
                cells = [clean(c) for c in r if c is not None]
                if cells and re.fullmatch(r"\d{1,2}", cells[0] or ""):
                    if len(cells) == len(inherited_cols):
                        rows.append(dict(zip(inherited_cols, cells)))
                    else:
                        anomalies.append({"cells": cells, "expected_len": len(inherited_cols)})
            return {"columns": None, "group_headers": [], "rows": rows, "anomalies": anomalies, "headerless": True}
        if hdr_i is None:
            continue
        h0 = [clean(c) for c in t[hdr_i] if c is not None]
        h0 = [re.sub(r"^.*\bQuestion$", "Question", c) for c in h0]  # e.g. 'rade 7 Question' bleed in 2017
        sub = []
        if hdr_i + 1 < len(t) and any(c and re.search(r"P-Value|Average", c) for c in t[hdr_i + 1]):
            sub = [clean(c) for c in t[hdr_i + 1] if c]
        main = [c for c in h0 if c and not re.search(r"Questions?:?$", c) or c == "Question"]
        groups = [c for c in h0 if c and re.search(r"Questions?:?$", c) and c != "Question"]
        cols = main + sub
        for r in t[hdr_i + 1:]:
            cells = [clean(c) for c in r if c is not None]
            if not cells or not re.fullmatch(r"\d{1,2}", cells[0] or ""):
                continue
            if len(cells) != len(cols):
                anomalies.append({"cells": cells, "expected_len": len(cols)})
                continue
            rows.append(dict(zip(cols, cells)))
        return {"columns": cols, "group_headers": groups, "rows": rows, "anomalies": anomalies}
    return {"columns": None, "group_headers": [], "rows": [], "anomalies": []}


def text_rows(page):
    """Plain-text reading: a row is a line that starts with a question number and holds a standard code."""
    lines = (page.extract_text() or "").splitlines()
    out = []
    for i, ln in enumerate(lines):
        m = ROW_TXT.match(ln)
        codes = CODE.findall(ln)
        if not (m and codes):
            continue
        ctx = " ".join(lines[max(0, i - 1): i + 2])
        typ = "MC" if "Multiple Choice" in ln or ("Multiple" in lines[i - 1] and "Choice" in ctx) else (
            "CR" if "Constructed" in ctx or "Response" in ctx else "?")
        nxt = lines[i + 1] if i + 1 < len(lines) else ""
        decs = [x for x in ln.split() if DEC.match(x)]
        if not decs and re.fullmatch(r"[\d.\s]+", nxt.strip() or "x"):
            decs = [x for x in nxt.split() if DEC.match(x)]  # 2019 puts P-values on the next line
        out.append({"q": int(m.group(1)), "type_text": typ, "codes": codes, "decimals": decs, "line": ln})
    return out


def is_code(s):
    return bool(s and CODE.fullmatch(s))


def audit_year(entry, year):
    path = os.path.join(ROOT, entry["local_file"])
    res = {"year": year, "file": entry["local_file"], "source_url": entry["source_url"]}
    with pdfplumber.open(path) as pdf:
        pages = find_map_pages(pdf)
        res["map_pages"] = pages
        res["pdf_pages"] = len(pdf.pages)
        trows, tcols, tgroups, tanom, xrows = [], None, [], [], []
        chars, images = 0, 0
        title = None
        for pno in pages:
            p = pdf.pages[pno - 1]
            chars += len(p.chars)
            images += len(p.images)
            txt = p.extract_text() or ""
            title = title or next((l for l in txt.splitlines() if "Map to the Standards" in l), None)
            tr = table_rows(p, tcols)
            if tr.get("headerless"):
                res.setdefault("headerless_continuation_pages", []).append(pno)
            if tr["columns"] and not tcols:
                tcols, tgroups = tr["columns"], tr["group_headers"]
            elif tr["columns"] and tr["columns"] != tcols:
                res.setdefault("column_changes", []).append({"page": pno, "columns": tr["columns"]})
            for r in tr["rows"]:
                r["_page"] = pno
            trows += tr["rows"]
            tanom += [dict(a, page=pno) for a in tr["anomalies"]]
            for r in text_rows(p):
                r["page"] = pno
                xrows.append(r)
        res["title_line"] = title
        res["chars_on_map_pages"] = chars
        res["images_on_map_pages"] = images
        res["is_text"] = chars > 500
        # text-layer subtitle lines (e.g. "Grade 7 Released Questions on EngageNY")
        first = pdf.pages[pages[0] - 1].extract_text().splitlines() if pages else []
        res["header_lines"] = first[:12]

    res["table"] = {"columns": tcols, "group_headers": tgroups, "row_count": len(trows), "anomalies": tanom}
    res["text"] = {"row_count": len(xrows)}
    # --- analysis from the table reading
    std_col = next((c for c in (tcols or []) if c in ("Standard", "Standards")), None)
    sec_col = next((c for c in (tcols or []) if c.startswith("Secondary")), None)
    sub_col = "Subscore" if tcols and "Subscore" in tcols else None
    pv_cols = [c for c in (tcols or []) if "P-Value" in c]
    avg_col = next((c for c in (tcols or []) if c.startswith("Average")), None)
    types = Counter()
    qs = []
    for r in trows:
        t = r.get("Type", "")
        types["MC" if "Multiple" in t else "CR" if "Constructed" in t else "other:" + t] += 1
        qs.append(int(r["Question"]))
    res["question_numbers"] = qs
    res["type_counts"] = dict(types)
    mc_q = [int(r["Question"]) for r in trows if "Multiple" in r.get("Type", "")]
    cr_q = [int(r["Question"]) for r in trows if "Constructed" in r.get("Type", "")]
    res["mc_questions"], res["cr_questions"] = mc_q, cr_q
    if qs:
        full = set(range(1, max(qs) + 1))
        res["skipped_numbers"] = sorted(full - set(qs))
        res["duplicates"] = [q for q, n in Counter(qs).items() if n > 1]
    points = Counter((("MC" if "Multiple" in r.get("Type", "") else "CR"), r.get("Points")) for r in trows)
    res["points_by_type"] = {f"{k[0]}:{k[1]}": v for k, v in points.items()}
    std_vals = [r.get(std_col) for r in trows] if std_col else []
    res["standard_column"] = std_col
    res["standard_not_a_code"] = [r for r in trows if std_col and not is_code(r.get(std_col))]
    prefixes = Counter(re.sub(r"\d.*$", "", s.split("Content.")[1]) if s and "Content." in s else str(s) for s in std_vals)
    res["code_prefixes"] = dict(prefixes)
    res["code_grades"] = dict(Counter(re.search(r"Content\.(?:NY-)?(\d)", s).group(1) if s and re.search(r"Content\.(?:NY-)?(\d)", s) else None for s in std_vals))
    res["example_rows_table"] = trows[:2] + [r for r in trows if "Constructed" in r.get("Type", "")][:1]
    res["example_lines_text"] = [x["line"] for x in xrows[:2]] + [x["line"] for x in xrows if x["type_text"] == "CR"][:1]
    if sec_col:
        filled = [r for r in trows if r.get(sec_col)]
        res["secondary"] = {"column": sec_col, "filled": len(filled), "blank": len(trows) - len(filled),
                            "max_codes_in_cell": max([len(CODE.findall(r[sec_col])) for r in filled] or [0]),
                            "non_code_values": sorted({r[sec_col] for r in filled if not CODE.fullmatch(r[sec_col].split()[0])})}
    if sub_col:
        blank = [r for r in trows if not r.get(sub_col)]
        res["subscore"] = {"filled": len(trows) - len(blank), "blank": len(blank),
                           "values": dict(Counter(r.get(sub_col) for r in trows)),
                           "blank_by_cluster": dict(Counter(r.get("Cluster") or r.get("Domain") for r in blank))}
    if pv_cols:
        mcpv, crpv = pv_cols[0], (pv_cols[1] if len(pv_cols) > 1 else None)
        res["p_value"] = {
            "columns": pv_cols, "avg_points_column": avg_col,
            "mc_blank": sum(1 for r in trows if "Multiple" in r.get("Type", "") and not r.get(mcpv)),
            "cr_blank": sum(1 for r in trows if "Constructed" in r.get("Type", "") and not (crpv and r.get(crpv))),
            "cr_avg_blank": sum(1 for r in trows if "Constructed" in r.get("Type", "") and not (avg_col and r.get(avg_col))),
            "non_decimal": sorted({r.get(c) for r in trows for c in pv_cols if r.get(c) and not DEC.match(r.get(c))}),
            "short_decimals": sorted({r.get(c) for r in trows for c in pv_cols if r.get(c) and re.fullmatch(r"0?\.\d", r.get(c))}),
        }
        # CR check: P-value == avg / points?
        bad = []
        for r in trows:
            if "Constructed" in r.get("Type", "") and crpv and r.get(crpv) and avg_col and r.get(avg_col):
                try:
                    calc = float(r[avg_col]) / float(r["Points"])
                    if abs(calc - float(r[crpv])) > 0.006:
                        bad.append({"q": r["Question"], "avg": r[avg_col], "points": r["Points"], "p": r[crpv]})
                except ValueError:
                    pass
        res["p_value"]["cr_ratio_mismatches"] = bad
    # --- table vs text agreement
    tmap = {(int(r["Question"]), r["_page"]): r.get(std_col) for r in trows}
    xmap = {(x["q"], x["page"]): x["codes"][0] for x in xrows}
    res["agreement"] = {
        "rows_only_in_table": sorted(set(tmap) - set(xmap)),
        "rows_only_in_text": sorted(set(xmap) - set(tmap)),
        "standard_mismatch": sorted(k for k in set(tmap) & set(xmap) if tmap[k] != xmap[k]),
        "text_type_unknown": [x["q"] for x in xrows if x["type_text"] == "?"],
        "text_type_disagrees": [x["q"] for x in xrows if (x["q"], x["page"]) in tmap and x["type_text"] != (
            "MC" if x["q"] in mc_q else "CR")],
        "text_secondary_found": sum(1 for x in xrows if len(x["codes"]) > 1),
        "text_rows_without_pvalue": [x["q"] for x in xrows if not x["decimals"]] if pv_cols else None,
    }
    return res


def released_items_standards(entry):
    """2013-2015: released PDFs print a per-item standard ('Measured CCLS' / 'Primary CCLS') under an item ID."""
    path = os.path.join(ROOT, entry["local_file"])
    with pdfplumber.open(path) as pdf:
        items, cur = [], None
        for i, p in enumerate(pdf.pages):
            for ln in (p.extract_text() or "").splitlines():
                if re.fullmatch(r"\d{9}_\d", ln.strip()):
                    cur = {"item_id": ln.strip(), "page": i + 1}
                    items.append(cur)
                m = re.match(r"^(Measured CCLS|Primary CCLS|Secondary CCLS|Key):\s*(.+)$", ln)
                if m and items:
                    items[-1].setdefault(m.group(1), m.group(2).strip())
                m = re.search(r"Answered Correctly:\s*(\S+)", ln)
                if m and items:
                    items[-1].setdefault("pct_correct", m.group(1))
        std_lines = []
        for p in pdf.pages:
            std_lines += re.findall(r"^(?:Measured CCLS|Primary CCLS):\s*(.+)$", p.extract_text() or "", re.M)
    return {"file": entry["local_file"], "item_ids_found": len(items), "standard_lines_found": len(std_lines),
            "items": items, "standard_lines": std_lines}


def main():
    files = json.load(open(MANIFEST))["files"]
    years = sorted({f["year"] for f in files})
    out = {"years": {}}
    for y in years:
        src = map_source(files, y)
        out["years"][y] = audit_year(src, y)
        if y <= 2015:
            rel = next(f for f in files if f["year"] == y and f["document_type"] == "released_questions")
            out["years"][y]["released_pdf_item_standards"] = released_items_standards(rel)
        r = out["years"][y]
        print(y, r["file"], "pages", r["map_pages"], "table rows", r["table"]["row_count"],
              "text rows", r["text"]["row_count"], r["type_counts"], "anomalies", len(r["table"]["anomalies"]))
    json.dump(out, open(OUT, "w"), indent=1, default=str)
    print("wrote", OUT)


if __name__ == "__main__":
    main()
