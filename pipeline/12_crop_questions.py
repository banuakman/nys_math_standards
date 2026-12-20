"""Version 2 groundwork: crop each released question out of its released-questions PDF.

Plan: "2026-12-20 Question database plan" (thread "Plan a one-time question database").
Tier 1 only: one PNG per question, kept as the master copy, plus the page and box it
was cut from so any crop can be remade and checked by hand. No text, no rubrics.

The images are NOT written into this repository (it is public). Pass --out-dir to a
private location. Only this script and the summary report live in the repo.

How a question is found (Grades 3-8 layout, checked on 2016 and 2019):
  - Each question starts with a gray number box in the left margin (fill about 200-215
    on a 0-255 gray scale, about 0.3 inch square). Boxes are found by pixel colour, so
    scanned pages (2016) work the same as text pages.
  - A question runs from its box down to the next box on the same page, or to the
    dashed footer line, with the right-aligned "GO ON" / "STOP" removed.
  - Box numbers are not read (no OCR). The boxes, in page order, are matched one to one
    with the year's question numbers in data/items.json, in order. If the counts differ
    the year fails and nothing is matched: never guess which box is which.
  - A question whose last box is at the bottom of a page and that continues on the next
    page is not handled yet; the report lists any crop that looks cut off.

Usage:
  python3 -I pipeline/12_crop_questions.py --raw-dir DIR --out-dir DIR --years 2016 2019
"""
import argparse, datetime, hashlib, json, os, sys

import numpy as np
import pypdfium2 as pdfium
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ITEMS = os.path.join(ROOT, "data", "items.json")
MANIFEST = os.path.join(ROOT, "data", "manifest.json")
REPORT = os.path.join(ROOT, "reports", "04-crop-prototype.md")

DPI = 200
EXTRACTOR_VERSION = "1"
GRAY_LO, GRAY_HI = 180, 232      # number-box fill
INK = 160                        # darker than this counts as ink
PAD_IN = 0.08                    # padding around a crop, inches


def render(page):
    return np.array(page.render(scale=DPI / 72).to_pil().convert("L"))


def find_boxes(a):
    """Return [(top, bottom, left, right)] of gray number boxes in the left margin, in pixels."""
    H, W = a.shape
    x0, x1 = int(0.04 * W), int(0.14 * W)
    band = a[:, x0:x1]
    gray = (band >= GRAY_LO) & (band <= GRAY_HI)
    rows = gray.sum(1) >= int(0.15 * DPI)          # a box row has >= 0.15 in of gray
    boxes, start = [], None
    for y, on in enumerate(list(rows) + [False]):
        if on and start is None:
            start = y
        elif not on and start is not None:
            h = y - start
            if 0.18 * DPI <= h <= 0.45 * DPI:        # box height 0.18-0.45 in
                cols = np.where(gray[start:y].sum(0) >= h * 0.5)[0]
                if len(cols) and 0.18 * DPI <= cols[-1] - cols[0] <= 0.45 * DPI:
                    boxes.append((start, y, x0 + cols[0], x0 + cols[-1]))
            start = None
    return boxes


def footer_y(a):
    """Top of the dashed footer line: the lowest row in the bottom 15% with ink across >30% of width."""
    H, W = a.shape
    ink = (a < INK).sum(1)
    for y in range(int(0.85 * H), H):
        if ink[y] > 0.3 * W:
            return y
    return int(0.95 * H)


def split_y(a, prev_bottom, box_top):
    """Where to cut between two questions on one page: the middle of the lowest blank band
    (no ink across the page, at least 0.08 in tall) above the next box. Math such as a
    stacked fraction can rise above its number box, so the box top alone is not safe."""
    ink = (a[prev_bottom:box_top] < INK).sum(1) > 0
    need, run = int(0.08 * DPI), 0
    for y in range(len(ink) - 1, -1, -1):
        if not ink[y]:
            run += 1
        else:
            if run >= need:
                return prev_bottom + y + 1 + run // 2
            run = 0
    return box_top - int(PAD_IN * DPI)


def content_bottom(a, top, limit):
    """Last row above limit with ink left of 75% width (skips the right-aligned GO ON)."""
    W = a.shape[1]
    left_ink = (a[top:limit, : int(0.75 * W)] < INK).sum(1)
    ys = np.where(left_ink > 0)[0]
    return top + ys[-1] if len(ys) else limit


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def crop_year(year, items, manifest, raw_dir, out_dir):
    src = next(m for m in manifest
               if m["year"] == year and m["document_type"] == "released_questions")
    pdf_path = os.path.join(raw_dir, os.path.basename(src["local_file"]))
    if sha256(pdf_path) != src["sha256"]:
        sys.exit(f"{year}: cached PDF does not match manifest sha256; re-download first")
    recs = sorted((r for r in items if r["year"] == year), key=lambda r: r["question_number"])
    pdf = pdfium.PdfDocument(pdf_path)
    found = []  # (page_no, box, page_array)
    pages = {}
    for i in range(len(pdf)):
        a = render(pdf[i])
        for b in find_boxes(a):
            found.append((i + 1, b))
            pages[i + 1] = a
    result = {"year": year, "records": len(recs), "boxes": len(found), "crops": [], "problems": []}
    if len(found) != len(recs):
        result["problems"].append(
            f"{len(found)} number boxes found for {len(recs)} records; year not matched")
        return result
    pad = int(PAD_IN * DPI)
    tops = {}  # crop top for a question that shares a page with the one above
    ydir = os.path.join(out_dir, "grade-7", str(year))
    os.makedirs(ydir, exist_ok=True)
    for k, (rec, (pno, b)) in enumerate(zip(recs, found)):
        a = pages[pno]
        H, W = a.shape
        nxt = found[k + 1] if k + 1 < len(found) else None
        same_page_next = nxt and nxt[0] == pno
        limit = split_y(a, b[1], nxt[1][0]) if same_page_next else footer_y(a) - pad
        top = tops.get(k, max(0, b[0] - pad))
        if not same_page_next:
            # remove the right-aligned GO ON / STOP that sits just above the footer line
            fy = footer_y(a)
            a = a.copy()
            a[max(0, fy - int(0.4 * DPI)):fy, int(0.8 * W):] = 255
        cb = content_bottom(a, b[1], limit)
        # stop the padding at the next ink below (for example the right-aligned GO ON)
        below = np.where((a[cb + 1:limit] < INK).sum(1) > 0)[0]
        bottom = min(cb + pad, cb + 1 + below[0] - 1 if len(below) else limit, limit)
        if same_page_next:
            tops[k + 1] = limit
        left, right = max(0, b[2] - pad), int(0.94 * W)
        crop = Image.fromarray(a[top:bottom, left:right])
        rel = f"grade-7/{year}/{rec['id']}.png"
        crop.save(os.path.join(out_dir, rel))
        to_pt = 72 / DPI
        entry = {
            "id": rec["id"],
            "source_pdf_url": src["source_url"],
            "source_pdf_sha256": src["sha256"],
            "regions": [{"page": pno, "box_pt": [round(v * to_pt, 1) for v in (left, top, right, bottom)]}],
            "image": {"path": rel, "dpi": DPI, "width": crop.width, "height": crop.height},
            "crop_checked": False,
            "text_latex": None, "text_checked": False, "alt_text": None, "rubric": None,
            "extracted_at": datetime.date.today().isoformat(),
            "extractor_version": EXTRACTOR_VERSION,
        }
        # flag crops that may be cut off: ink right at the bottom limit
        if bottom >= limit and not same_page_next:
            result["problems"].append(f"{rec['id']}: ink reaches the page footer; may continue on next page")
        if crop.height < 0.6 * DPI:
            result["problems"].append(f"{rec['id']}: crop under 0.6 inch tall")
        result["crops"].append(entry)
    return result


def contact_sheet(out_dir, year, crops, width=1600, cols=4):
    """One image showing every crop of a year, labelled with its id, for a check by eye."""
    cw = width // cols
    thumbs = []
    for c in crops:
        im = Image.open(os.path.join(out_dir, c["image"]["path"])).convert("RGB")
        im.thumbnail((cw - 10, 10_000))
        thumbs.append((c["id"], im))
    rows, y, row_h, x = [], 0, 0, 0
    placed = []
    for i, (cid, im) in enumerate(thumbs):
        if i % cols == 0 and i:
            y += row_h + 30
            row_h = 0
        x = (i % cols) * cw
        placed.append((cid, im, x, y))
        row_h = max(row_h, im.height)
    sheet = Image.new("RGB", (width, y + row_h + 30), "white")
    d = ImageDraw.Draw(sheet)
    for cid, im, x, yy in placed:
        sheet.paste(im, (x + 5, yy + 22))
        d.rectangle([x + 4, yy + 21, x + 5 + im.width, yy + 22 + im.height], outline=(200, 0, 0))
        d.text((x + 5, yy + 4), cid, fill=(0, 0, 0))
    path = os.path.join(out_dir, f"contact-sheet-{year}.png")
    sheet.save(path)
    return path


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--raw-dir", required=True, help="folder holding the cached released PDFs")
    ap.add_argument("--out-dir", required=True, help="private folder for crops (not this repo)")
    ap.add_argument("--years", type=int, nargs="+", required=True)
    args = ap.parse_args()
    out_dir = os.path.abspath(args.out_dir)
    if out_dir.startswith(ROOT + os.sep):
        sys.exit("--out-dir is inside the public repository; choose a private folder")
    items = json.load(open(ITEMS))
    manifest = json.load(open(MANIFEST))["files"]
    os.makedirs(out_dir, exist_ok=True)
    qpath = os.path.join(out_dir, "questions.json")
    questions = json.load(open(qpath)) if os.path.exists(qpath) else []
    results = []
    for year in args.years:
        r = crop_year(year, items, manifest, args.raw_dir, out_dir)
        if r["crops"]:
            r["sheet"] = contact_sheet(out_dir, year, r["crops"])
            ids = {c["id"] for c in r["crops"]}
            questions = [q for q in questions if q["id"] not in ids] + r["crops"]
        results.append(r)
    questions.sort(key=lambda q: q["id"])
    with open(qpath, "w") as f:
        json.dump(questions, f, indent=1)
    write_report(results)
    for r in results:
        print(r["year"], f"records={r['records']} boxes={r['boxes']} crops={len(r['crops'])}",
              f"problems={len(r['problems'])}")
        for p in r["problems"]:
            print("  -", p)


def write_report(results):
    lines = ["# Question crop prototype", "",
             "Generated by pipeline/12_crop_questions.py. Images are kept in a private store, "
             "not in this repository.", "",
             "| Year | Records in items.json | Number boxes found | Crops | Flags |",
             "| --- | --- | --- | --- | --- |"]
    for r in results:
        lines.append(f"| {r['year']} | {r['records']} | {r['boxes']} | {len(r['crops'])} | {len(r['problems'])} |")
    lines += ["", "## Flags", ""]
    for r in results:
        for p in r["problems"]:
            lines.append(f"- {r['year']}: {p}")
    if not any(r["problems"] for r in results):
        lines.append("None.")
    lines += ["", "## Check by eye", "",
              "Counts only prove that every record got one crop. Each run writes a contact sheet "
              "per year (contact-sheet-YEAR.png in the private store) showing every crop with its id; "
              "a person checks that the printed number matches the id and nothing is cut off.", "",
              "2026-12-20, 2016 and 2019: all 75 crops checked; numbers match ids. Two fixes came "
              "from this check: 2016 Q15's stacked fraction rose above its number box and was split "
              "into Q14 (cuts now go through the blank band above the next box), and 2016 Q59 kept "
              "part of the page's GO ON (now blanked above the footer line)."]
    with open(REPORT, "w") as f:
        f.write("\n".join(lines) + "\n")


if __name__ == "__main__":
    main()
