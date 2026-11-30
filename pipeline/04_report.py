"""Step 2: write reports/02-extraction.md from data/items.json, reports/02-validation.json,
reports/02-extract-log.json and reports/02-unparsed.md.

Run after 03_extract.py and validate.py.  Usage: python3 -I pipeline/04_report.py
"""
import json, os, random, re
from collections import Counter, defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
items = json.load(open(os.path.join(ROOT, "data", "items.json")))
val = json.load(open(os.path.join(ROOT, "reports", "02-validation.json")))
log = json.load(open(os.path.join(ROOT, "reports", "02-extract-log.json")))
unparsed_md = open(os.path.join(ROOT, "reports", "02-unparsed.md")).read()
OUT = os.path.join(ROOT, "reports", "02-extraction.md")
SEED = 20261129
FAMILY_A = (2013, 2014, 2015)

by_year = defaultdict(list)
for r in items:
    by_year[r["year"]].append(r)
years = sorted(by_year)


def fmt(v):
    if v is None:
        return "—"
    if isinstance(v, list):
        return ", ".join(v) if v else "—"
    return str(v)


def pdf_name(url):
    return url.rsplit("/", 1)[-1]


L = []
w = L.append
w("# 02 · Grade 7 extraction (2013–2026)\n")
w("Step 2 of 4. One record per released Grade 7 question, in `data/items.json`. Values are copied as printed; "
  "standard codes are not normalised yet (step 3 does that).\n")
w("- Extractor: `pipeline/03_extract.py` (family A parser for 2013–2015, family B parser for 2016–2026)")
w("- Validator: `pipeline/validate.py` → `reports/02-validation.json`")
w("- This report: `pipeline/04_report.py`; extractor log (repeat check, administration sentences): `reports/02-extract-log.json`")
w("- Rerun: `python3 -I pipeline/03_extract.py && python3 -I pipeline/validate.py && python3 -I pipeline/04_report.py` (needs the PDFs in `data/raw/`)\n")

n_unparsed = unparsed_md.count("\n## ")
w("## Acceptance check\n")
w("| Check | Result |\n|---|---|")
w(f"| `validate.py` passes | **{'Yes' if val['passed'] else 'No'}.** {sum(c['passed'] for c in val['checks'].values())} of {len(val['checks'])} checks pass. |")
w(f"| `reports/02-unparsed.md` is empty or has a proposed fix per row | **{'Empty' if n_unparsed == 0 else f'{n_unparsed} rows, each with a proposed fix'}.** |")
nullp = sum(1 for r in items if r["p_value"] is None)
w(f"| Total records | **{len(items)}**, of which **{nullp}** have a null p_value (by year below). |\n")

w("## Counts per year\n")
w("| Year | Parser | Records | MC | CR | Null p_value | Calculated p_value | Session | Administration | Repeats linked |")
w("|---|---|---|---|---|---|---|---|---|---|")
for y in years:
    rs = by_year[y]
    t = Counter(r["question_type"] for r in rs)
    sess = Counter(r["session"] for r in rs)
    sess_s = "null" if set(sess) == {None} else ", ".join(f"S{k}: {v}" for k, v in sorted(sess.items(), key=lambda kv: (kv[0] is None, kv[0])))
    w(f"| {y} | {'A' if y in FAMILY_A else 'B'} | {len(rs)} | {t['multiple_choice']} | {t['constructed_response']} | "
      f"{sum(1 for r in rs if r['p_value'] is None)} | {sum(1 for r in rs if r['p_value_calculated'])} | {sess_s} | "
      f"{rs[0]['administration']} | {sum(1 for r in rs if r['repeat_of'])} |")
t = Counter(r["question_type"] for r in items)
w(f"| **All** | | **{len(items)}** | {t['multiple_choice']} | {t['constructed_response']} | **{nullp}** | "
  f"{sum(1 for r in items if r['p_value_calculated'])} | | | {sum(1 for r in items if r['repeat_of'])} |\n")
w("Why p_value is null: 2013 and 2014 print no statewide results at all; 2021's map has no P-value columns. "
  "Every other year has a p_value on every record.\n")
w("Administration comes from the sentence \"New York State administered the … tests in <Month> <year>\" on the "
  "released PDF's opening pages; 2026 has no such sentence and prints only \"Spring 2026\" on the cover:\n")
for y, s in log["administration_sentences"].items():
    w(f"- {y}: \"{s}\"")
w("")

w("## Validation results\n")
w("| Check | Result |\n|---|---|")
for name, c in val["checks"].items():
    w(f"| {name} | {'PASS' if c['passed'] else 'FAIL: ' + '; '.join(c['failures'][:10])} |")
w("")
w("Standard code patterns accepted (per framework): CCSS accepts the full map form (2016–2022), the short dotted form "
  "printed in 2013–2014 (`7.NS.1d`) and the short comma form printed in 2015 (`7.NS,1,d`); NGLS accepts "
  "`NGLS.Math.Content.NY-<grade>.<domain>.<number><letter>` (2023–2026). The framework must be CCSS through 2022 "
  "and NGLS from 2023. I also checked that the validator fails when a record is broken on purpose "
  "(wrong points, unknown code, p_value 1.3, duplicate id).\n")

w("## Unparsed rows\n")
w("**None.** " if n_unparsed == 0 else f"**{n_unparsed}** rows; see `reports/02-unparsed.md`. ")
w("Two rows needed code changes on the first run, both now handled and not data problems: the 2018 map's "
  "\"Session 1 continued\" label row on page 38 (now read as a section label), and 2026's administration (now read "
  "from the cover).\n")

w("## Things to know about the data\n")
w("1. **2014 has 37 released questions, not 36 as the audit said** (decision 14). The 37th is item 134070503 on "
  "released PDF page 88 (\"Convert 3/11 to a decimal equivalent using long division\", 2 points). Its standard line "
  "on page 89 prints as `Measured 7.NS.2d`, without \"CCLS:\", so the audit's search missed it. The record's notes say so.")
w("2. **2015 constructed response p_value is calculated** (decision 15): Statewide Average Points Earned ÷ points "
  "possible, stored to 4 decimal places with `p_value_calculated: true`. All other p-values are as printed and "
  "`p_value_calculated` is false.")
w("3. **2013–2015 multiple-choice points** are not printed per item in the released PDFs. They are stored as 1 "
  "because every multiple-choice row in those years' item maps is worth 1 point; each record's notes say so. "
  "Constructed-response points come from the rubric (\"out of N points\") or 2015's \"out of N\" average line.")
w("4. **Session**: 2018–2026 maps group rows under \"Session 1\" / \"Session 2\", which fill `session`. 2016–2017 "
  "group them under \"Book 1/2/3\"; books are not sessions, so `session` is null and the book is in notes. "
  "2013–2015 print neither.")
w("5. **Multi-line cells found in the real data**: ")
wrapped = [r for r in items if r["notes"] and ("spans more than one line" in r["notes"] or "Standard cell wraps" in r["notes"])]
types_wrapped = Counter(r["year"] for r in items if r["notes"] and "Type cell wraps" in r["notes"])
WRAP_NOTE = re.compile(r'(Secondary Standard\(s\) cell spans[^"]*"[^"]*"\.|Standard cell wraps[^.]*\.)')
for r in wrapped:
    w(f"   - `{r['id']}`: " + WRAP_NOTE.search(r["notes"]).group(0))
w(f"   - The Type cell wraps (\"Multiple / Choice\") on {sum(types_wrapped.values())} rows in "
  f"{', '.join(map(str, sorted(types_wrapped)))}; cluster names such as \"Ratios and Proportional / Relationships\" wrap in "
  "most years. Both are joined with a space.")
w("   - No secondary cell in any year holds two codes. The two-code case is still covered by a test in `validate.py`, "
  "with a wrapped second code, alongside wrapped primary codes, cluster names and types.")
w("6. **Blank Subscore** (2021, 2023, 2025, 2026) is null with the note \"the subscore is not reported for the "
  "<domain> domain\" (decision 11). It is blank only for Geometry and Statistics and Probability rows: "
  f"{sum(1 for r in items if r['notes'] and 'Subscore is blank' in r['notes'])} records.")
w("7. **Constructed-response keys**: 2024 and 2025 print `n/a` in the Key column for 1-point constructed-response "
  "questions. `answer_key` is null and the note records the printed `n/a`.")
w("8. **2013's two-code standard line** `7.SP.6; 7.SP.7a` (item 134070096_3) is stored as primary `7.SP.6` and "
  "secondary `7.SP.7a`, with the line kept in notes (decision 9).")
w("9. **2015 item 144070151_2** prints its ID line as `144070151_2 1`; the trailing `1` is not part of the ID (it sits "
  "where a fraction in the question begins). It is noted, not stored.\n")

w("## 2021 repeats\n")
rep = log["repeats_2021"]
linked = [e for e in rep if e["repeat_of"] and not e.get("linked_by")]
visual = [e for e in rep if e.get("linked_by") == "visual comparison"]
w(f"**{len(linked) + len(visual)} of 26** 2021 questions are linked with `repeat_of` (decision 7). Every one links "
  "to a 2019 released question. Each link needs the same key and the same standard (compared on the code itself, "
  f"e.g. `7.EE.B.4a`). {len(linked)} were linked by matching question text from the PDF text layer and "
  f"{len(visual)} by visual comparison of the rendered pages (step 3).\n")
w("\"Matching text\" means one of two things. Either the two texts are identical once case, spaces and punctuation "
  "are removed, or the whole of one appears unbroken inside the other. The second case covers a stray line from the "
  "neighbouring question that the page cut picked up. Texts under 80 characters never count, because math printed as "
  "images leaves generic stems like \"Which expression is equivalent to ? A B C D\".\n")
w("| 2021 record | Linked to | Text match | Similarity |\n|---|---|---|---|")
for e in linked:
    c = next(c for c in e["candidates"] if c["id"] == e["repeat_of"])
    w(f"| `{e['id']}` | `{e['repeat_of']}` (page {c['page']}) | {'identical' if c['text_exact_match'] else 'contained'} | {c['text_similarity']} |")
w("")
w("**Linked by visual comparison (step 3).** The text layer could not confirm these: the page is image-only, or the "
  "stem is under 80 characters. Both pages of each pair were rendered and compared by eye; each pair has the same "
  "wording, numbers, figure and answer choices. Each record's notes say the link was made by visual comparison.\n")
w("| 2021 record (page) | Linked to (page) |\n|---|---|")
for e in visual:
    w(f"| `{e['id']}` ({e['pages'][0]}) | `{e['repeat_of']}` ({e['pages'][1]}) |")
w("")
w("**Not linked.** These 2021 questions share a key and a standard with an earlier released 2019 question, but "
  "the pages show different questions, so they stay unlinked.\n")
w("| 2021 record | Earlier record with the same key and standard | Why not linked |\n|---|---|---|")
for e in rep:
    if e["repeat_of"]:
        continue
    if e.get("visual_check"):
        w(f"| `{e['id']}` | {', '.join('`' + c['id'] + '`' for c in e['candidates'] if c['id'].startswith('grade-7-2019'))} | compared by eye in step 3: {e['visual_check']} |")
        continue
    cands = [c for c in e["candidates"] if c["id"].startswith("grade-7-2019") or c["text_available"]]
    if not cands:
        continue
    why = []
    if not e["text_available"]:
        why.append("2021 page has no text layer")
    for c in cands:
        if e["text_available"] and not c["text_available"]:
            why.append(f"{c['id'].split('-')[2]} page has no text layer")
        elif e["text_available"] and c["text_available"]:
            why.append(f"{c['id'].split('-')[3]}: " + (f"text identical but under 80 characters, too generic to match on" if c['text_similarity'] == 1.0 and min(c['text_length']) < 80 else f"text {'under 80 characters' if min(c['text_length']) < 80 else 'differs'} (similarity {c['text_similarity']})"))
    w(f"| `{e['id']}` | {', '.join('`' + c['id'] + '`' for c in cands)} | {'; '.join(sorted(set(why)))} |")
w("\nThe same key and standard alone never sets `repeat_of`. Earlier candidates from 2013-2018 (in "
  "`reports/02-extract-log.json`) were not linked. The ones step 3 looked at (2013 items 134070003_1 and "
  "124070006_3, 2014 item 134070054_4, 2017 Q14 and Q15, 2019 Q35) are different questions. The 2016 and 2018 "
  "candidates were not compared.\n")

w("## Spot-check sheet\n")
w(f"Five records per year, picked at random (seed {SEED}, so a rerun picks the same ones). Open the PDF at the page "
  "shown and compare. For 2016–2026 the page is the map table. For 2013–2015 there are two pages: the question page "
  "(where the item ID and key are) and the standard page (the \"Measured/Primary CCLS\" line).\n")
rng = random.Random(SEED)
for y in years:
    pick = sorted(rng.sample(by_year[y], 5), key=lambda r: (r["question_number"] or 0, r["id"]))
    url = pick[0]["source_pdf_url"]
    w(f"### {y} — [{pdf_name(url)}]({url})\n")
    if y in FAMILY_A:
        w("| Item ID | Question page | Standard page | Type | Key | Points | Standard | Secondary | p_value (printed) | Avg points |")
        w("|---|---|---|---|---|---|---|---|---|---|")
        for r in pick:
            w(f"| {r['item_id']} | {r['released_pdf_page']} | {r['map_page']} | {r['question_type'].replace('_', ' ')} | "
              f"{fmt(r['answer_key'])} | {r['points']} | {r['standard_original']} | {fmt(r['secondary_standards_original'])} | "
              f"{fmt(r['p_value'])}{' (calculated)' if r['p_value_calculated'] else (' (' + r['p_value_printed'] + ')' if r['p_value_printed'] else '')} | "
              f"{fmt(r['average_points_earned'])} |")
    else:
        w(f"| Q | Map page | Session | Type | Key | Points | Standard | {pick[0]['cluster_label']} | Subscore | Secondary | p_value | Avg points |")
        w("|---|---|---|---|---|---|---|---|---|---|---|---|")
        for r in pick:
            w(f"| {r['question_number']} | {r['map_page']} | {fmt(r['session'])} | {r['question_type'].replace('_', ' ')} | "
              f"{fmt(r['answer_key'])} | {r['points']} | {r['standard_original']} | {fmt(r['cluster'])} | {fmt(r['subscore'])} | "
              f"{fmt(r['secondary_standards_original'])} | {fmt(r['p_value_printed'])} | {fmt(r['average_points_earned'])} |")
    w("")

open(OUT, "w").write("\n".join(L))
print(f"wrote {OUT}")
