# 01 · Grade 7 mathematics data audit (2013–2026)

Step 1 of 4. Audit only: this documents what each year's map to the standards looks like so the step 2 extractor can be built on facts. No item records were extracted.

- Source index: https://www.nysedregents.org/ei/ei-math.html (fetched 2026-11-29, cached at `data/raw/ei-math.html`)
- File inventory: `data/manifest.json`
- Machine-readable findings behind this report: `reports/01-audit-data.json`, produced by `pipeline/02_audit.py`
- Downloader: `pipeline/01_download.py`

## Acceptance check

| Check | Result |
|---|---|
| Manifest has every Grade 7 file linked on the page | **Yes.** 38 entries: 30 Grade 7 files, plus 8 "Grades 3–8" educator guides listed under the years 2018–2026. |
| Every file opens | **32 of 38.** All 32 downloaded files open (pypdf page count recorded, SHA-256 re-verified on the Mac copy). **6 educator guides (2021–2026) did not download**: they are hosted on www.nysed.gov, which fails TLS through this environment's network proxy, and 2 of the 6 links on the page are plain `http://`. Each is in the manifest with `opens: false` and a `download_error`. None of them holds a standards map. |
| A row for every year 2013–2026 except 2020 | **Yes.** 13 rows. The page lists no 2020 entry at all (no tests were given in spring 2020). |
| Year the codes switch from Common Core to Next Generation | **2023.** See below. |

## Common Core to Next Generation switch: 2023

- **2022** map (`2022-released-items-math-g7.pdf`, pages 33–34): all 31 rows use Common Core, e.g. `1 Multiple Choice D 1 CCSS.Math.Content.7.SP.C.5 Statistics and Probability 0.75`.
- **2023** map (`2023-released-items-math-g7.pdf`, page 35): all 31 rows use Next Generation, e.g. `1 Multiple Choice B 1 NGLS.Math.Content.NY-7.NS.2c The Number System The Number System 0.89`.
- No year mixes the two systems. 2013–2022 are 100% `CCSS.Math.Content.*`; 2023–2026 are 100% `NGLS.Math.Content.NY-*`.

## Summary table

"Rows" means rows in the map. For 2013–2015 the map covers the whole operational test, not only the released questions (see Surprises). Every map has a real text layer; none is a scanned image.

| Year | Family | Map file : pages | Rows (MC / CR) | Code system | Cluster/Domain | Subscore | Secondary | P-value | Text layer |
|---|---|---|---|---|---|---|---|---|---|
| 2013 | A | `2013_ccmath7imrev.pdf` : 1–3 of 3 | 58 (48 / 10) | CCSS | — | no | no | no | text (3527 chars) |
| 2014 | A | `2014_ccmath7im14.pdf` : 1–3 of 3 | 58 (48 / 10) | CCSS | — | no | no | no | text (3551 chars) |
| 2015 | A | `2015_ccmath7im15.pdf` : 1–3 of 3 | 58 (48 / 10) | CCSS | — | no | yes (5 filled) | no | text (3797 chars) |
| 2016 | B | `2016_2016-released-items-math-g7.pdf` : 40–41 of 41 | 41 (31 / 10) | CCSS | Cluster | no | yes (3 filled) | yes (0 blank) | text (4370 chars) |
| 2017 | B | `2017_2017-released-items-math-g7crp3.pdf` : 50–52 of 52 | 48 (38 / 10) | CCSS | Cluster | no | yes (1 filled) | yes (0 blank) | text (5304 chars) |
| 2018 | B | `2018_2018-released-items-math-g7.pdf` : 37–38 of 38 | 34 (26 / 8) | CCSS | Cluster | no | no | yes (0 blank) | text (3470 chars) |
| 2019 | B | `2019_2019-released-items-math-g7.pdf` : 35–36 of 36 | 34 (26 / 8) | CCSS | Cluster | no | no | yes (0 blank) | text (3294 chars) |
| 2021 | C | `2021_2021-released-items-math-g7.pdf` : 24 of 24 | 26 (26 / 0) | CCSS | Cluster | yes (6 blank) | yes (0 filled) | no | text (2860 chars) |
| 2022 | B | `2022_2022-released-items-math-g7.pdf` : 33–34 of 34 | 31 (23 / 8) | CCSS | Cluster | no | no | yes (0 blank) | text (3071 chars) |
| 2023 | D | `2023_2023-released-items-math-g7.pdf` : 35 of 35 | 31 (21 / 10) | NGLS | Cluster | yes (6 blank) | yes (3 filled) | yes (0 blank) | text (3922 chars) |
| 2024 | D | `2024_2024-released-items-math-g7.pdf` : 36 of 36 | 31 (21 / 10) | NGLS | Domain | no | yes (1 filled) | yes (0 blank) | text (3185 chars) |
| 2025 | D | `2025_2025-released-items-math-g7.pdf` : 37 of 37 | 31 (21 / 10) | NGLS | Cluster | yes (5 blank) | yes (4 filled) | yes (0 blank) | text (3947 chars) |
| 2026 | D | `2026_2026-released-items-math-g7.pdf` : 38 of 38 | 42 (34 / 8) | NGLS | Cluster | yes (8 blank) | yes (1 filled) | yes (0 blank) | text (4889 chars) |

Two-level headers: from 2016 on (except 2021), the last three columns sit under group headers ("Multiple Choice Questions" / "Constructed Response Questions"). The column names above are the lower-level names, as pdfplumber returns them.

## Extraction method comparison

Each map was read two ways: `pdfplumber` `extract_tables()` and plain `extract_text()` with a line-based reader. Both found the same rows, the same question numbers and the same primary standard code on **every row in every year** (0 mismatches across 523 rows).

**pdfplumber table extraction is the more reliable method, and the one to build step 2 on.**

- It keeps empty cells in place, so a blank Subscore, Secondary Standard or CR P-value stays a blank in the right column. Plain text drops blanks, so you can't tell which column a value belongs to. In 2021, for example, `4 Multiple Choice A 1 CCSS.Math.Content.7.G.B.4 Geometry` could have a blank Subscore or a blank Cluster.
- It keeps wrapped cells together. In plain text, `Ratios and Proportional` / `Relationships` and `Multiple` / `Choice` (2017) split across lines around the row. In 2017 the only Secondary Standard (Q16) wraps as `CCSS.Math.Content.7.` / `EE.B.4`, and the text reader missed it completely.
- 2019 prints each P-value on the line below its row in the text layer.
- My simple text reader got the type of the first constructed-response row wrong in 2018, 2022 and 2023–2026, because the line above it says "Multiple Choice".

Two things the step 2 parser needs to handle with pdfplumber:
- 2015's item map table has merged cells that come back padded with `None`. Dropping `None` cells (not empty strings) fixes the alignment.
- 2019 page 36 and 2022 page 34 continue the table with no header row, so they must reuse the columns from the page before.

Plain text is still useful as a cross-check: row count and question numbers per page.

## Format families

The "family" is the parser. Within a family, columns are optional and are matched by header name, never by position.

### Family A: separate item map PDF (2013, 2014, 2015)

- Separate 3-page PDF (`ccmath7imrev.pdf`, `ccmath7im14.pdf`, `ccmath7im15.pdf`), with a "Book 1/2/3" section label on each group of rows.
- Columns: `Question | Type | Points | Standard` (2013 prints `Standards`, plural), plus `Secondary Standard(s)` in 2015 only.
- No Key, no Cluster, no P-value.
- In the text layer, "Constructed Response" wraps above and below the row.
- 58 rows each year. That is far more questions than were released, so the map appears to cover the whole test, not only the released subset.
- **These maps can't be joined to the released questions by question number.** The released PDFs for these years print no test question numbers. See Surprises and open question 1.

### Family B: map at the end of the released PDF, header-driven (2016–2019, 2021, 2022, 2023–2026)

One header-driven parser handles all of these years. The layouts differ only in which optional columns are present:

| Variant | Years | Columns beyond `Question, Type, Key, Points, Standard` | Code system |
|---|---|---|---|
| B1 | 2016, 2017 | Cluster, Secondary Standard(s), MC P-value, Average Points Earned, CR P-value | CCSS |
| B2 | 2018, 2019, 2022 | Cluster, MC P-value, Average Points Earned, CR P-value | CCSS |
| B3 | 2021 | Cluster, Subscore, Secondary Standard(s). **No P-value columns.** One-level header. | CCSS |
| B4 | 2023, 2025, 2026 | Cluster, Subscore, Secondary Standard(s), MC P-value, Average Points Earned, CR P-value | NGLS |
| B5 | 2024 | **Domain** (instead of Cluster), Secondary Standard(s), MC P-value, Average Points Earned, CR P-value. No Subscore. | NGLS |

The code system is a separate switch from the layout. A code normalizer needs two patterns:
- CCSS: `CCSS.Math.Content.<grade>.<domain>.<cluster letter>.<number><optional letter>`, e.g. `CCSS.Math.Content.7.EE.B.4a`
- NGLS: `NGLS.Math.Content.NY-<grade>.<domain>.<number><optional letter>`, e.g. `NGLS.Math.Content.NY-7.EE.4a` (no cluster letter)

If you'd rather keep parsers smaller, B splits cleanly into "with P-values" (B1, B2, B4, B5) and "2021 only" (B3). Either way, 2016–2026 do not need a parser per year.

## Per-year detail

Verbatim rows are copied from the PDF text layer. Constructed-response rows in Family A and in 2017 lose the wrapped "Constructed Response" / "Multiple Choice" text from the line, which is why they look shorter.

### 2013

- **File and pages:** `data/raw/2013_ccmath7imrev.pdf`, page(s) 1–3 of 3.
- **Title line:** "2013 Mathematics Tests Map to the Standards"
- **Columns (pdfplumber, in order):** `Question` | `Type` | `Points` | `Standards`
- **Rows:** 58 = 48 multiple choice + 10 constructed response. Points: CR:2 ×6, CR:3 ×4, MC:1 ×48.
- **Question numbers present:** 1–8, 12–19, 24–31, 35–42, 46–53, 58–65, 69–78  (MC 1–8, 12–19, 24–31, 35–42, 46–53, 58–65; CR 69–78)
- **Skipped (1 to 78):** 9–11, 20–23, 32–34, 43–45, 54–57, 66–68 (20 numbers)
- **Standard grades:** Grade 6: 1, Grade 7: 57
- **Verbatim rows (text layer):**
  - `1 Multiple Choice 1 CCSS.Math.Content.6.SP.B.4`
  - `2 Multiple Choice 1 CCSS.Math.Content.7.EE.B.4b`
  - `69 2 CCSS.Math.Content.7.RP.A.2b`
- **Secondary Standard(s):** column not present.
- **Subscore:** column not present.
- **P-value:** column not present.
- **pdfplumber vs plain text:** same 58 rows, same question numbers, standard code identical on every row (mismatches: 0).

### 2014

- **File and pages:** `data/raw/2014_ccmath7im14.pdf`, page(s) 1–3 of 3.
- **Title line:** "2014 Mathematics Tests Map to the Standards"
- **Columns (pdfplumber, in order):** `Question` | `Type` | `Points` | `Standard`
- **Rows:** 58 = 48 multiple choice + 10 constructed response. Points: CR:2 ×6, CR:3 ×4, MC:1 ×48.
- **Question numbers present:** 1–5, 7–13, 15–18, 20–23, 25–33, 35–38, 40–50, 52–65  (MC 1–5, 7–13, 15–18, 20–23, 25–33, 35–38, 40–50, 52–55; CR 56–65)
- **Skipped (1 to 65):** 6, 14, 19, 24, 34, 39, 51 (7 numbers)
- **Standard grades:** Grade 6: 1, Grade 7: 57
- **Verbatim rows (text layer):**
  - `1 Multiple Choice 1 CCSS.Math.Content.7.NS.A.1d`
  - `2 Multiple Choice 1 CCSS.Math.Content.7.EE.B.4b`
  - `56 2 CCSS.Math.Content.7.NS.A.1d`
- **Secondary Standard(s):** column not present.
- **Subscore:** column not present.
- **P-value:** column not present.
- **pdfplumber vs plain text:** same 58 rows, same question numbers, standard code identical on every row (mismatches: 0).

### 2015

- **File and pages:** `data/raw/2015_ccmath7im15.pdf`, page(s) 1–3 of 3.
- **Title line:** "2015 Mathematics Tests Map to the Standards"
- **Columns (pdfplumber, in order):** `Question` | `Type` | `Points` | `Standard` | `Secondary Standard(s)`
- **Rows:** 58 = 48 multiple choice + 10 constructed response. Points: CR:2 ×6, CR:3 ×4, MC:1 ×48.
- **Question numbers present:** 1–7, 9–12, 14–15, 17–19, 21–30, 32–41, 44–65  (MC 1–7, 9–12, 14–15, 17–19, 21–30, 32–41, 44–55; CR 56–65)
- **Skipped (1 to 65):** 8, 13, 16, 20, 31, 42–43 (7 numbers)
- **Standard grades:** Grade 6: 1, Grade 7: 57
- **Verbatim rows (text layer):**
  - `1 Multiple Choice 1 CCSS.Math.Content.7.NS.A.1d CCSS.Math.Content.7.NS.A.1b`
  - `2 Multiple Choice 1 CCSS.Math.Content.7.EE.B.4a`
  - `56 2 CCSS.Math.Content.7.G.A.1`
- **Secondary Standard(s):** present; 5 filled, 53 blank; max one code per cell.
- **Subscore:** column not present.
- **P-value:** column not present.
- **pdfplumber vs plain text:** same 58 rows, same question numbers, standard code identical on every row (mismatches: 0).

### 2016

- **File and pages:** `data/raw/2016_2016-released-items-math-g7.pdf`, page(s) 40–41 of 41.
- **Title line:** "2016 Mathematics Tests Map to the Standards"
- **Columns (pdfplumber, in order):** `Question` | `Type` | `Key` | `Points` | `Standard` | `Cluster` | `Secondary Standard(s)` | `Percentage of Students Who Answered Correctly (P-Value)` | `Average Points Earned` | `P-Value (Average Points Earned ÷ Total Possible Points)`; group headers over the last three: `Multiple Choice Questions:`, `Constructed Response Questions:`
- **Rows:** 41 = 31 multiple choice + 10 constructed response. Points: CR:2 ×6, CR:3 ×4, MC:1 ×31.
- **Question numbers present:** 1–2, 7–16, 20–22, 27–29, 33–45, 52–61  (MC 1–2, 7–16, 20–22, 27–29, 33–45; CR 52–61)
- **Skipped (1 to 61):** 3–6, 17–19, 23–26, 30–32, 46–51 (20 numbers)
- **Standard grades:** Grade 7: 41
- **Verbatim rows (text layer):**
  - `1 Multiple Choice C 1 CCSS.Math.Content.7.G.A.1 Geometry 0.70`
  - `2 Multiple Choice B 1 CCSS.Math.Content.7.NS.A.1d The Number System 0.40`
  - `52 Constructed Response 2 CCSS.Math.Content.7.SP.C.6 Statistics and Probability 0.61 0.30`
- **Secondary Standard(s):** present; 3 filled, 38 blank; max one code per cell.
- **Subscore:** column not present.
- **P-value:** present; MC blank 0, CR blank 0, CR average points blank 0; CR P-value = average ÷ points holds for every CR row.
- **pdfplumber vs plain text:** same 41 rows, same question numbers, standard code identical on every row (mismatches: 0).

### 2017

- **File and pages:** `data/raw/2017_2017-released-items-math-g7crp3.pdf`, page(s) 50–52 of 52.
- **Title line:** "2017 Mathematics Tests Map to the Standards"
- **Columns (pdfplumber, in order):** `Question` | `Type` | `Key` | `Points` | `Standard` | `Cluster` | `Secondary Standard(s)` | `Percentage of Students Who Answered Correctly (P-Value)` | `Average Points Earned` | `P-Value (Average Points Earned ÷ Total Possible Points)`; group headers over the last three: `Multiple Choice Questions:`, `Constructed Response Questions:`
- **Rows:** 48 = 38 multiple choice + 10 constructed response. Points: CR:2 ×6, CR:3 ×4, MC:1 ×38.
- **Question numbers present:** 1–4, 9–16, 19–22, 25–28, 32–47, 50–61  (MC 1–4, 9–16, 19–22, 25–28, 32–47, 50–51; CR 52–61)
- **Skipped (1 to 61):** 5–8, 17–18, 23–24, 29–31, 48–49 (13 numbers)
- **Standard grades:** Grade 7: 48
- **Verbatim rows (text layer):**
  - `1 C 1 CCSS.Math.Content.7.NS.A.1b The Number System 0.76`
  - `2 D 1 CCSS.Math.Content.7.EE.B.4a Expressions and Equations 0.65`
  - `52 2 CCSS.Math.Content.7.EE.B.3 Expressions and Equations 0.94 0.47`
- **Secondary Standard(s):** present; 1 filled, 47 blank; max one code per cell.
- **Subscore:** column not present.
- **P-value:** present; MC blank 0, CR blank 0, CR average points blank 0; CR P-value = average ÷ points holds for every CR row.
- **pdfplumber vs plain text:** same 48 rows, same question numbers, standard code identical on every row (mismatches: 0).

### 2018

- **File and pages:** `data/raw/2018_2018-released-items-math-g7.pdf`, page(s) 37–38 of 38.
- **Title line:** "2018 Mathematics Tests Map to the Standards"
- **Columns (pdfplumber, in order):** `Question` | `Type` | `Key` | `Points` | `Standard` | `Cluster` | `Percentage of Students Who Answered Correctly (P-Value)` | `Average Points Earned` | `P-Value (Average Points Earned ÷ Total Possible Points)`; group headers over the last three: `Multiple Choice Questions:`, `Constructed Response Questions:`
- **Rows:** 34 = 26 multiple choice + 8 constructed response. Points: CR:2 ×7, CR:3 ×1, MC:1 ×26.
- **Question numbers present:** 1–3, 6–7, 10–11, 16–17, 22–23, 26–48  (MC 1–3, 6–7, 10–11, 16–17, 22–23, 26–40; CR 41–48)
- **Skipped (1 to 48):** 4–5, 8–9, 12–15, 18–21, 24–25 (14 numbers)
- **Standard grades:** Grade 6: 1, Grade 7: 33
- **Verbatim rows (text layer):**
  - `1 Multiple Choice B 1 CCSS.Math.Content.7.NS.A.2d The Number System 0.83`
  - `2 Multiple Choice C 1 CCSS.Math.Content.7.G.B.4 Geometry 0.43`
  - `42 Constructed Response 2 CCSS.Math.Content.7.NS.A.3 The Number System 1.44 0.72`
- **Secondary Standard(s):** column not present.
- **Subscore:** column not present.
- **P-value:** present; MC blank 0, CR blank 0, CR average points blank 0; CR P-value = average ÷ points holds for every CR row.
- **pdfplumber vs plain text:** same 34 rows, same question numbers, standard code identical on every row (mismatches: 0).

### 2019

- **File and pages:** `data/raw/2019_2019-released-items-math-g7.pdf`, page(s) 35–36 of 36 (page 36 continues the table with no header row).
- **Title line:** "2019 Mathematics Tests Map to the Standards"
- **Columns (pdfplumber, in order):** `Question` | `Type` | `Key` | `Points` | `Standard` | `Cluster` | `Percentage of Students Who Answered Correctly (P-Value)` | `Average Points Earned` | `P-Value (Average Points Earned ÷ Total Possible Points)`; group headers over the last three: `Multiple Choice Questions:`, `Constructed Response Questions:`
- **Rows:** 34 = 26 multiple choice + 8 constructed response. Points: CR:2 ×7, CR:3 ×1, MC:1 ×26.
- **Question numbers present:** 1–5, 9–10, 13–16, 19–20, 27–32, 34–48  (MC 1–5, 9–10, 13–16, 19–20, 27–32, 34–40; CR 41–48)
- **Skipped (1 to 48):** 6–8, 11–12, 17–18, 21–26, 33 (14 numbers)
- **Standard grades:** Grade 6: 1, Grade 7: 33
- **Verbatim rows (text layer):**
  - `1 Multiple Choice A 1 CCSS.Math.Content.7.EE.B.4a Expressions and Equations`
  - `2 Multiple Choice B 1 CCSS.Math.Content.7.NS.A.2d The Number System`
  - `41 Constructed Response 2 CCSS.Math.Content.7.EE.B.3 Expressions and Equations`
- **Secondary Standard(s):** column not present.
- **Subscore:** column not present.
- **P-value:** present; MC blank 0, CR blank 0, CR average points blank 0; CR P-value = average ÷ points holds for every CR row; one-digit decimals printed: 0.4, 0.8.
- **pdfplumber vs plain text:** same 34 rows, same question numbers, standard code identical on every row (mismatches: 0).

### 2021

- **File and pages:** `data/raw/2021_2021-released-items-math-g7.pdf`, page(s) 24 of 24.
- **Title line:** "2021 Mathematics Tests Map to the Standards"
- **Columns (pdfplumber, in order):** `Question` | `Type` | `Key` | `Points` | `Standard` | `Cluster` | `Subscore` | `Secondary Standard(s)`
- **Rows:** 26 = 26 multiple choice + 0 constructed response. Points: MC:1 ×26.
- **Question numbers present:** 1–26  (MC 1–26; CR none)
- **Skipped (1 to 26):** none (0 numbers)
- **Standard grades:** Grade 7: 26
- **Verbatim rows (text layer):**
  - `1 Multiple Choice A 1 CCSS.Math.Content.7.EE.B.4a Expressions and Equations Expressions and Equations`
  - `2 Multiple Choice B 1 CCSS.Math.Content.7.NS.A.2d The Number System The Number System`
- **Secondary Standard(s):** present; 0 filled, 26 blank; max one code per cell.
- **Subscore:** present; 6 blank, all in Geometry (2), Statistics and Probability (4).
- **P-value:** column not present.
- **pdfplumber vs plain text:** same 26 rows, same question numbers, standard code identical on every row (mismatches: 0).

### 2022

- **File and pages:** `data/raw/2022_2022-released-items-math-g7.pdf`, page(s) 33–34 of 34 (page 34 continues the table with no header row).
- **Title line:** "2022 Mathematics Tests Map to the Standards"
- **Columns (pdfplumber, in order):** `Question` | `Type` | `Key` | `Points` | `Standard` | `Cluster` | `Percentage of Students Who Answered Correctly (P-Value)` | `Average Points Earned` | `P-Value (Average Points Earned ÷ Total Possible Points)`; group headers over the last three: `Multiple Choice Questions`, `Constructed Response Questions`
- **Rows:** 31 = 23 multiple choice + 8 constructed response. Points: CR:2 ×7, CR:3 ×1, MC:1 ×23.
- **Question numbers present:** 1–2, 4–5, 9–11, 19–21, 25–26, 28, 31–48  (MC 1–2, 4–5, 9–11, 19–21, 25–26, 28, 31–40; CR 41–48)
- **Skipped (1 to 48):** 3, 6–8, 12–18, 22–24, 27, 29–30 (17 numbers)
- **Standard grades:** Grade 6: 1, Grade 7: 30
- **Verbatim rows (text layer):**
  - `1 Multiple Choice D 1 CCSS.Math.Content.7.SP.C.5 Statistics and Probability 0.75`
  - `2 Multiple Choice A 1 CCSS.Math.Content.7.RP.A.3 0.74`
  - `42 Constructed Response 2 CCSS.Math.Content.7.NS.A.3 The Number System 1.32 0.66`
- **Secondary Standard(s):** column not present.
- **Subscore:** column not present.
- **P-value:** present; MC blank 0, CR blank 0, CR average points blank 0; CR P-value = average ÷ points holds for every CR row; one-digit decimals printed: 0.3, 0.4, 0.5.
- **pdfplumber vs plain text:** same 31 rows, same question numbers, standard code identical on every row (mismatches: 0).

### 2023

- **File and pages:** `data/raw/2023_2023-released-items-math-g7.pdf`, page(s) 35 of 35.
- **Title line:** "2023 Mathematics Tests Map to the Standards"
- **Columns (pdfplumber, in order):** `Question` | `Type` | `Key` | `Points` | `Standard` | `Cluster` | `Subscore` | `Secondary Standard(s)` | `Percentage of Students Who Answered Correctly (P-Value)` | `Average Points Earned` | `P-Value (Average Points Earned ÷ Total Possible Points)`; group headers over the last three: `Multiple Choice Questions`, `Constructed Response Questions`
- **Rows:** 31 = 21 multiple choice + 10 constructed response. Points: CR:1 ×3, CR:2 ×6, CR:3 ×1, MC:1 ×21.
- **Question numbers present:** 1–2, 4–5, 8–9, 13, 16–18, 21, 23, 25, 31–48  (MC 1–2, 4–5, 8–9, 13, 16–18, 21, 23, 25, 31–38; CR 39–48)
- **Skipped (1 to 48):** 3, 6–7, 10–12, 14–15, 19–20, 22, 24, 26–30 (17 numbers)
- **Standard grades:** Grade 6: 2, Grade 7: 29
- **Verbatim rows (text layer):**
  - `1 Multiple Choice B 1 NGLS.Math.Content.NY-7.NS.2c The Number System The Number System 0.89`
  - `2 Multiple Choice D 1 NGLS.Math.Content.NY-7.EE.3 Expressions and Equations Expressions and Equations 0.78`
  - `40 Constructed Response 1 NGLS.Math.Content.NY-7.NS.3 The Number System The Number System 0.57 0.57`
- **Secondary Standard(s):** present; 3 filled, 28 blank; max one code per cell.
- **Subscore:** present; 6 blank, all in Statistics and Probability (5), Geometry (1).
- **P-value:** present; MC blank 0, CR blank 0, CR average points blank 0; CR P-value = average ÷ points holds for every CR row; one-digit decimals printed: 0.4, 0.7.
- **pdfplumber vs plain text:** same 31 rows, same question numbers, standard code identical on every row (mismatches: 0).

### 2024

- **File and pages:** `data/raw/2024_2024-released-items-math-g7.pdf`, page(s) 36 of 36.
- **Title line:** "2024 Mathematics Tests Map to the Standards"
- **Columns (pdfplumber, in order):** `Question` | `Type` | `Key` | `Points` | `Standard` | `Domain` | `Secondary Standard(s)` | `Percentage of Students Who Answered Correctly (P-Value)` | `Average Points Earned` | `P-Value (Average Points Earned ÷ Total Possible Points)`; group headers over the last three: `Multiple Choice Questions`, `Constructed Response Questions`
- **Rows:** 31 = 21 multiple choice + 10 constructed response. Points: CR:1 ×3, CR:2 ×6, CR:3 ×1, MC:1 ×21.
- **Question numbers present:** 1, 4–5, 7, 10–11, 13–15, 17, 21, 26, 29–31, 33–48  (MC 1, 4–5, 7, 10–11, 13–15, 17, 21, 26, 29–31, 33–38; CR 39–48)
- **Skipped (1 to 48):** 2–3, 6, 8–9, 12, 16, 18–20, 22–25, 27–28, 32 (17 numbers)
- **Standard grades:** Grade 6: 1, Grade 7: 30
- **Verbatim rows (text layer):**
  - `1 Multiple Choice B 1 NGLS.Math.Content.NY-7.RP.2b Ratios and Proportional Relationships 0.89`
  - `4 Multiple Choice A 1 NGLS.Math.Content.NY-7.EE.4a Expressions and Equations 0.68`
  - `40 Constructed Response n/a 1 NGLS.Math.Content.NY-7.NS.2c The Number System 0.81 0.81`
- **Secondary Standard(s):** present; 1 filled, 30 blank; max one code per cell.
- **Subscore:** column not present.
- **P-value:** present; MC blank 0, CR blank 0, CR average points blank 0; CR P-value = average ÷ points holds for every CR row.
- **pdfplumber vs plain text:** same 31 rows, same question numbers, standard code identical on every row (mismatches: 0).

### 2025

- **File and pages:** `data/raw/2025_2025-released-items-math-g7.pdf`, page(s) 37 of 37.
- **Title line:** "2025 Mathematics Tests Map to the Standards"
- **Columns (pdfplumber, in order):** `Question` | `Type` | `Key` | `Points` | `Standard` | `Cluster` | `Subscore` | `Secondary Standard(s)` | `Percentage of Students Who Answered Correctly (P-Value)` | `Average Points Earned` | `P-Value (Average Points Earned ÷ Total Possible Points)`; group headers over the last three: `Multiple Choice Questions`, `Constructed-Response Questions`
- **Rows:** 31 = 21 multiple choice + 10 constructed response. Points: CR:1 ×3, CR:2 ×6, CR:3 ×1, MC:1 ×21.
- **Question numbers present:** 2–3, 8, 10, 13–14, 17, 20–21, 23, 25, 27–29, 32–48  (MC 2–3, 8, 10, 13–14, 17, 20–21, 23, 25, 27–29, 32–38; CR 39–48)
- **Skipped (1 to 48):** 1, 4–7, 9, 11–12, 15–16, 18–19, 22, 24, 26, 30–31 (17 numbers)
- **Standard grades:** Grade 6: 1, Grade 7: 30
- **Verbatim rows (text layer):**
  - `2 Multiple Choice C 1 NGLS.Math.Content.NY-7.RP.2a Ratios and Proportional Relationships Ratios and Proportional Relationships 0.81`
  - `3 Multiple Choice B 1 NGLS.Math.Content.NY-7.SP.8b Statistics and Probability 0.82`
  - `40 Constructed Response n/a 1 NGLS.Math.Content.NY-7.NS.2c The Number System The Number System 0.70 0.70`
- **Secondary Standard(s):** present; 4 filled, 27 blank; max one code per cell.
- **Subscore:** present; 5 blank, all in Statistics and Probability (4), Geometry (1).
- **P-value:** present; MC blank 0, CR blank 0, CR average points blank 0; CR P-value = average ÷ points holds for every CR row.
- **pdfplumber vs plain text:** same 31 rows, same question numbers, standard code identical on every row (mismatches: 0).

### 2026

- **File and pages:** `data/raw/2026_2026-released-items-math-g7.pdf`, page(s) 38 of 38.
- **Title line:** "2026 Mathematics Tests Map to the Standards"
- **Columns (pdfplumber, in order):** `Question` | `Type` | `Key` | `Points` | `Standard` | `Cluster` | `Subscore` | `Secondary Standard(s)` | `Percentage of Students Who Answered Correctly (P-Value)` | `Average Points Earned` | `P-Value (Average Points Earned ÷ Total Possible Points)`; group headers over the last three: `Multiple Choice Questions`, `Constructed-Response Questions`
- **Rows:** 42 = 34 multiple choice + 8 constructed response. Points: CR:1 ×2, CR:2 ×5, CR:3 ×1, MC:1 ×34.
- **Question numbers present:** 1–8, 10–15, 17–23, 25–27, 29–38, 40–41, 43–48  (MC 1–8, 10–15, 17–23, 25–27, 29–38; CR 40–41, 43–48)
- **Skipped (1 to 48):** 9, 16, 24, 28, 39, 42 (6 numbers)
- **Standard grades:** Grade 6: 2, Grade 7: 40
- **Verbatim rows (text layer):**
  - `1 Multiple Choice B 1 NGLS.Math.Content.NY-7.EE.4a Expressions and Equations Expressions and Equations 0.79`
  - `2 Multiple Choice D 1 NGLS.Math.Content.NY-7.NS.1b The Number System The Number System 0.82`
  - `41 Constructed Response 1 NGLS.Math.Content.NY-7.EE.1 Expressions and Equations Expressions and Equations 0.27 0.27`
- **Secondary Standard(s):** present; 1 filled, 41 blank; max one code per cell.
- **Subscore:** present; 8 blank, all in Statistics and Probability (6), Geometry (2).
- **P-value:** present; MC blank 0, CR blank 0, CR average points blank 0; CR P-value = average ÷ points holds for every CR row.
- **pdfplumber vs plain text:** same 42 rows, same question numbers, standard code identical on every row (mismatches: 0).


## Surprises (things that contradict or go beyond CLAUDE.md)

1. **2013–2015 item maps appear to cover the whole test, not just the released questions.** Each map has 58 rows: 48 MC and 10 CR, with question numbers up to 78 (2013) or 65 (2014, 2015) and some gaps. The released PDFs hold far fewer questions: 15 in 2013, 36 in 2014 and 34 in 2015, counting the "Measured CCLS" / "Primary CCLS" lines. The released PDFs **print no test question numbers**. Each question is labelled only by an item ID such as `124070017_3`. Nothing in the files links a released question to a map row, so CLAUDE.md's "the item map is a separate PDF" is true but not enough to join them.
2. **2013–2015 released PDFs carry their own per-question standard.**
   - 2013 and 2014: `Measured CCLS: 7.NS.1d` (short code, no `CCSS.Math.Content.` prefix and no cluster letter).
   - 2015: `Primary CCLS: 7.NS,1,d` (commas instead of dots), plus `Secondary CCLS:` and `Percentage of Students Statewide Who Answered Correctly: 84%` (a percentage, not a decimal).
   - One 2013 question lists two standards on one line: `7.SP.6; 7.SP.7a`.
3. **The 2015 released file is not named "sample annotated items".** It is `2015-released-items-math-g7.pdf`. Only 2013 and 2014 use the "sample annotated items" name.
4. **2021 reuses earlier test questions.** The 2021 PDF says the test "would include previously administered questions". On 7 of the 11 2021 question pages I checked, the first long line of question text appears word for word in the 2019 released PDF. The map rows line up too: 2021 Q1–5 have the same key and standard as 2019 Q1–5, and 2021 Q7–8 match 2019 Q9–10. Without deduplication, the teacher would see the same question under both years.
5. **2021 has no P-value columns at all** and no constructed-response questions: all 26 rows are MC, numbered 1–26 with no gaps, because the whole Session 1 booklet was released.
6. **Subscore is blank for every Statistics and Probability and every Geometry row** in 2021, 2023, 2025 and 2026, and filled for the other domains. That looks like a design choice (subscores reported only for RP, NS and EE), not missing data.
7. **2024 has no Subscore column** and labels the domain column "Domain". 2023, 2025 and 2026 use "Cluster" plus "Subscore". CLAUDE.md mentions 2024's "Domain", but not that Subscore is absent only in 2024.
8. **Secondary Standard(s) also exists in 2015, 2016, 2017, 2021 and 2023–2026**, not only 2024 and 2026. It is mostly blank: 0–5 filled per year, and never more than one code per cell. 2018, 2019 and 2022 have no such column.
9. **2017 Q16's secondary standard is `CCSS.Math.Content.7.EE.B.4`**, a cluster-level code with no sub-letter, and it wraps across two lines in the PDF.
10. **2026 P-values are all present.** CLAUDE.md warned they might be missing for the newest year. No P-value is blank in any year that has the column.
11. **One-point constructed-response questions exist from 2023 on** (3 per year in 2023–2025, 2 in 2026). Their Key is blank in 2023 and 2026 and printed as `n/a` in 2024 and 2025.
12. **P-values are sometimes printed with one decimal place:** `0.4`, `0.8` in 2019; `0.3`, `0.4`, `0.5` in 2022; `0.4`, `0.7` in 2023. They are still decimals. For every CR row, P-value = Average Points Earned ÷ Points, to within rounding.
13. **The released share varies more than "about 75%"**, measured as map rows over the highest question number:
    - 2016: 41 of 61
    - 2017: 48 of 61
    - 2018, 2019: 34 of 48
    - 2022–2025: 31 of 48
    - 2026: 42 of 48
    - 2021: 26 of 26
14. **Grade 6 standards appear** in 2013, 2014, 2015, 2018, 2019, 2022, 2023 (2 rows), 2024, 2025 and 2026 (2 rows), as CLAUDE.md expected.
15. **Section labels change.** 2013–2017 group rows under "Book 1/2/3", and question numbers run to 61 in 2016–2017. From 2018 on, rows are grouped under "Session 1 / Session 2" and run to 48. These labels sit in the table as their own rows, which a parser must skip.
16. **Educator guides moved hosts.** 2013–2019 guides are on nysedregents.org (grade-specific for 2013–2017, Grades 3–8 for 2018–2019). The 2021–2026 guides are on www.nysed.gov, and 2 of those links are `http://`.

## Open questions for step 2

1. **How should 2013–2015 questions be mapped?** The released PDFs carry their own standard per question, but no question number, while the item maps have question numbers but cover the whole test. I recommend using the per-question standard printed in the released PDF (with the item ID and PDF page) and treating the item maps as reference only. The alternative is matching released questions to map rows by hand.
2. **Should 2021 questions that repeat 2019 questions appear once or twice?** Options: show them under both years, or keep one record and note "also on the 2021 test".
3. **Should the 2015 "Percentage … Answered Correctly: 84%" be stored?** It could be kept as printed, or converted to 0.84. CLAUDE.md says P-values are decimals and nothing should be inferred.
4. **Should two-standard lines such as 2013's `7.SP.6; 7.SP.7a` count as primary plus secondary, or as two primaries?**
5. **Should cluster-level codes such as 2017's `7.EE.B.4` match every sub-standard (7.EE.4a and 7.EE.4b) in the standard picker, or go on the review list?**
6. **Is "blank" Subscore for SP and Geometry stored as null?** I'd store null with a note that it's by design.
7. **Should the 6 www.nysed.gov educator guides be fetched some other way, or dropped?** They aren't needed for the maps. Banu can download them in a browser and drop them into `data/raw/`, and the manifest can be re-run.
