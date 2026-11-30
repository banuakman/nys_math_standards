# 02 · Grade 7 extraction (2013–2026)

Step 2 of 4. One record per released Grade 7 question, in `data/items.json`. Values are copied as printed; standard codes are not normalised yet (step 3 does that).

- Extractor: `pipeline/03_extract.py` (family A parser for 2013–2015, family B parser for 2016–2026)
- Validator: `pipeline/validate.py` → `reports/02-validation.json`
- This report: `pipeline/04_report.py`; extractor log (repeat check, administration sentences): `reports/02-extract-log.json`
- Rerun: `python3 -I pipeline/03_extract.py && python3 -I pipeline/validate.py && python3 -I pipeline/04_report.py` (needs the PDFs in `data/raw/`)

## Acceptance check

| Check | Result |
|---|---|
| `validate.py` passes | **Yes.** 9 of 9 checks pass. |
| `reports/02-unparsed.md` is empty or has a proposed fix per row | **Empty.** |
| Total records | **435**, of which **78** have a null p_value (by year below). |

## Counts per year

| Year | Parser | Records | MC | CR | Null p_value | Calculated p_value | Session | Administration | Repeats linked |
|---|---|---|---|---|---|---|---|---|---|
| 2013 | A | 15 | 12 | 3 | 15 | 0 | null | april | 0 |
| 2014 | A | 37 | 30 | 7 | 37 | 0 | null | april | 0 |
| 2015 | A | 34 | 28 | 6 | 0 | 6 | null | april | 0 |
| 2016 | B | 41 | 31 | 10 | 0 | 0 | null | april | 0 |
| 2017 | B | 48 | 38 | 10 | 0 | 0 | null | may | 0 |
| 2018 | B | 34 | 26 | 8 | 0 | 0 | S1: 19, S2: 15 | may | 0 |
| 2019 | B | 34 | 26 | 8 | 0 | 0 | S1: 19, S2: 15 | may | 0 |
| 2021 | B | 26 | 26 | 0 | 26 | 0 | S1: 26 | may | 19 |
| 2022 | B | 31 | 23 | 8 | 0 | 0 | S1: 16, S2: 15 | may | 0 |
| 2023 | B | 31 | 21 | 10 | 0 | 0 | S1: 15, S2: 16 | may | 0 |
| 2024 | B | 31 | 21 | 10 | 0 | 0 | S1: 15, S2: 16 | may | 0 |
| 2025 | B | 31 | 21 | 10 | 0 | 0 | S1: 15, S2: 16 | spring | 0 |
| 2026 | B | 42 | 34 | 8 | 0 | 0 | S1: 28, S2: 14 | spring | 0 |
| **All** | | **435** | 337 | 98 | **78** | 6 | | | 19 |

Why p_value is null: 2013 and 2014 print no statewide results at all; 2021's map has no P-value columns. Every other year has a p_value on every record.

Administration comes from the sentence "New York State administered the … tests in <Month> <year>" on the released PDF's opening pages; 2026 has no such sentence and prints only "Spring 2026" on the cover:

- 2013: "administered the first ELA/Literacy and Mathematics Common Core tests in April 2013"
- 2014: "administered the ELA/Literacy and Mathematics Common Core tests in April 2014"
- 2015: "administered the ELA/Literacy and Mathematics Common Core tests in April 2015"
- 2016: "administered the Mathematics Common Core Tests in April 2016"
- 2017: "administered the Mathematics Common Core Tests in May 2017"
- 2018: "administered the Mathematics Tests in May 2018"
- 2019: "administered the Mathematics Tests in May 2019"
- 2021: "administered the Mathematics Tests in May 2021"
- 2022: "administered the Mathematics Tests in May 2022"
- 2023: "administered the Mathematics Tests in May 2023"
- 2024: "administered the Mathematics Tests in May 2024"
- 2025: "administered the Mathematics Tests in Spring 2025"
- 2026: "cover: Spring 2026 RELEASED QUESTIONS"

## Validation results

| Check | Result |
|---|---|
| Row count per year equals the audit | PASS |
| Question numbers equal the audit's list (2016-2026); 2013-2015 use item IDs | PASS |
| No duplicate ids; ids follow the course-year-question pattern | PASS |
| Every standard code matches a known pattern for its framework | PASS |
| p_value is between 0 and 1 or null | PASS |
| Constructed response: p_value equals average_points_earned / points within rounding | PASS |
| points is 1 for multiple choice; keys are A-D for multiple choice and null otherwise | PASS |
| Schema, course fields, provenance and repeat links are well formed | PASS |
| Multi-line cells (wrapped codes, two secondary codes, wrapped names) parse correctly | PASS |

Standard code patterns accepted (per framework): CCSS accepts the full map form (2016–2022), the short dotted form printed in 2013–2014 (`7.NS.1d`) and the short comma form printed in 2015 (`7.NS,1,d`); NGLS accepts `NGLS.Math.Content.NY-<grade>.<domain>.<number><letter>` (2023–2026). The framework must be CCSS through 2022 and NGLS from 2023. I also checked that the validator fails when a record is broken on purpose (wrong points, unknown code, p_value 1.3, duplicate id).

## Unparsed rows

**None.** 
Two rows needed code changes on the first run, both now handled and not data problems: the 2018 map's "Session 1 continued" label row on page 38 (now read as a section label), and 2026's administration (now read from the cover).

## Things to know about the data

1. **2014 has 37 released questions, not 36 as the audit said** (decision 14). The 37th is item 134070503 on released PDF page 88 ("Convert 3/11 to a decimal equivalent using long division", 2 points). Its standard line on page 89 prints as `Measured 7.NS.2d`, without "CCLS:", so the audit's search missed it. The record's notes say so.
2. **2015 constructed response p_value is calculated** (decision 15): Statewide Average Points Earned ÷ points possible, stored to 4 decimal places with `p_value_calculated: true`. All other p-values are as printed and `p_value_calculated` is false.
3. **2013–2015 multiple-choice points** are not printed per item in the released PDFs. They are stored as 1 because every multiple-choice row in those years' item maps is worth 1 point; each record's notes say so. Constructed-response points come from the rubric ("out of N points") or 2015's "out of N" average line.
4. **Session**: 2018–2026 maps group rows under "Session 1" / "Session 2", which fill `session`. 2016–2017 group them under "Book 1/2/3"; books are not sessions, so `session` is null and the book is in notes. 2013–2015 print neither.
5. **Multi-line cells found in the real data**: 
   - `grade-7-2017-q16`: Secondary Standard(s) cell spans more than one line in the PDF: "CCSS.Math.Content.7. / EE.B.4".
   - The Type cell wraps ("Multiple / Choice") on 48 rows in 2017; cluster names such as "Ratios and Proportional / Relationships" wrap in most years. Both are joined with a space.
   - No secondary cell in any year holds two codes. The two-code case is still covered by a test in `validate.py`, with a wrapped second code, alongside wrapped primary codes, cluster names and types.
6. **Blank Subscore** (2021, 2023, 2025, 2026) is null with the note "the subscore is not reported for the <domain> domain" (decision 11). It is blank only for Geometry and Statistics and Probability rows: 25 records.
7. **Constructed-response keys**: 2024 and 2025 print `n/a` in the Key column for 1-point constructed-response questions. `answer_key` is null and the note records the printed `n/a`.
8. **2013's two-code standard line** `7.SP.6; 7.SP.7a` (item 134070096_3) is stored as primary `7.SP.6` and secondary `7.SP.7a`, with the line kept in notes (decision 9).
9. **2015 item 144070151_2** prints its ID line as `144070151_2 1`; the trailing `1` is not part of the ID (it sits where a fraction in the question begins). It is noted, not stored.

## 2021 repeats

**19 of 26** 2021 questions are linked with `repeat_of` (decision 7). Every one links to a 2019 released question. Each link needs the same key and the same standard (compared on the code itself, e.g. `7.EE.B.4a`). 12 were linked by matching question text from the PDF text layer and 7 by visual comparison of the rendered pages (step 3).

"Matching text" means one of two things. Either the two texts are identical once case, spaces and punctuation are removed, or the whole of one appears unbroken inside the other. The second case covers a stray line from the neighbouring question that the page cut picked up. Texts under 80 characters never count, because math printed as images leaves generic stems like "Which expression is equivalent to ? A B C D".

| 2021 record | Linked to | Text match | Similarity |
|---|---|---|---|
| `grade-7-2021-q4` | `grade-7-2019-q4` (page 9) | identical | 1.0 |
| `grade-7-2021-q5` | `grade-7-2019-q5` (page 9) | identical | 1.0 |
| `grade-7-2021-q10` | `grade-7-2019-q13` (page 11) | identical | 1.0 |
| `grade-7-2021-q11` | `grade-7-2019-q14` (page 11) | identical | 1.0 |
| `grade-7-2021-q12` | `grade-7-2019-q15` (page 12) | identical | 1.0 |
| `grade-7-2021-q13` | `grade-7-2019-q16` (page 12) | identical | 1.0 |
| `grade-7-2021-q15` | `grade-7-2019-q19` (page 13) | identical | 1.0 |
| `grade-7-2021-q20` | `grade-7-2019-q27` (page 14) | contained | 0.927 |
| `grade-7-2021-q22` | `grade-7-2019-q29` (page 15) | contained | 0.808 |
| `grade-7-2021-q23` | `grade-7-2019-q30` (page 15) | contained | 0.917 |
| `grade-7-2021-q24` | `grade-7-2019-q31` (page 16) | contained | 0.946 |
| `grade-7-2021-q25` | `grade-7-2019-q32` (page 16) | contained | 0.967 |

**Linked by visual comparison (step 3).** The text layer could not confirm these: the page is image-only, or the stem is under 80 characters. Both pages of each pair were rendered and compared by eye; each pair has the same wording, numbers, figure and answer choices. Each record's notes say the link was made by visual comparison.

| 2021 record (page) | Linked to (page) |
|---|---|
| `grade-7-2021-q1` (9) | `grade-7-2019-q1` (8) |
| `grade-7-2021-q2` (9) | `grade-7-2019-q2` (8) |
| `grade-7-2021-q3` (9) | `grade-7-2019-q3` (8) |
| `grade-7-2021-q7` (11) | `grade-7-2019-q9` (10) |
| `grade-7-2021-q8` (12) | `grade-7-2019-q10` (10) |
| `grade-7-2021-q16` (16) | `grade-7-2019-q20` (13) |
| `grade-7-2021-q21` (19) | `grade-7-2019-q28` (14) |

**Not linked.** These 2021 questions share a key and a standard with an earlier released 2019 question, but the pages show different questions, so they stay unlinked.

| 2021 record | Earlier record with the same key and standard | Why not linked |
|---|---|---|
| `grade-7-2021-q14` | `grade-7-2019-q3` | compared by eye in step 3: different question: a sofa discount and sales-tax question; 2019 Q3 is a lunch tip question (2021 page 15, 2019 page 8) |

The same key and standard alone never sets `repeat_of`. Earlier candidates from 2013-2018 (in `reports/02-extract-log.json`) were not linked. The ones step 3 looked at (2013 items 134070003_1 and 124070006_3, 2014 item 134070054_4, 2017 Q14 and Q15, 2019 Q35) are different questions. The 2016 and 2018 candidates were not compared.

## Spot-check sheet

Five records per year, picked at random (seed 20261129, so a rerun picks the same ones). Open the PDF at the page shown and compare. For 2016–2026 the page is the map table. For 2013–2015 there are two pages: the question page (where the item ID and key are) and the standard page (the "Measured/Primary CCLS" line).

### 2013 — [2013-math-grade-7-sample-annotated-items.pdf](https://www.nysedregents.org/ei/math/2013/english/2013-math-grade-7-sample-annotated-items.pdf)

| Item ID | Question page | Standard page | Type | Key | Points | Standard | Secondary | p_value (printed) | Avg points |
|---|---|---|---|---|---|---|---|---|---|
| 124070001_3 | 10 | 10 | multiple choice | C | 1 | 7.RP.1 | — | — | — |
| 124070006_3 | 19 | 19 | multiple choice | C | 1 | 7.RP.2b | — | — | — |
| 124070035_2 | 7 | 7 | multiple choice | B | 1 | 7.EE.4a | — | — | — |
| 134070003_1 | 13 | 13 | multiple choice | A | 1 | 7.EE.4a | — | — | — |
| 134070096_3 | 4 | 4 | multiple choice | C | 1 | 7.SP.6 | 7.SP.7a | — | — |

### 2014 — [2014-math-grade-7-sample-annotated-items.pdf](https://www.nysedregents.org/ei/math/2014/english/2014-math-grade-7-sample-annotated-items.pdf)

| Item ID | Question page | Standard page | Type | Key | Points | Standard | Secondary | p_value (printed) | Avg points |
|---|---|---|---|---|---|---|---|---|---|
| 124070026_4 | 9 | 9 | multiple choice | D | 1 | 7.EE.1 | — | — | — |
| 134070060_1 | 40 | 40 | multiple choice | A | 1 | 7.RP.3 | — | — | — |
| 134070082_2 | 49 | 49 | multiple choice | B | 1 | 7.EE.1 | — | — | — |
| 134070083_1 | 26 | 26 | multiple choice | A | 1 | 7.EE.1 | — | — | — |
| 134070417_1 | 23 | 23 | multiple choice | A | 1 | 7.SP.6 | — | — | — |

### 2015 — [2015-released-items-math-g7.pdf](https://www.nysedregents.org/ei/math/2015/english/2015-released-items-math-g7.pdf)

| Item ID | Question page | Standard page | Type | Key | Points | Standard | Secondary | p_value (printed) | Avg points |
|---|---|---|---|---|---|---|---|---|---|
| 134070046_2 | 10 | 10 | multiple choice | B | 1 | 7.RP,2,d | — | 0.73 (73%) | — |
| 134070068_3 | 12 | 12 | multiple choice | C | 1 | 7.NS,2,a | — | 0.68 (68%) | — |
| 134070300_2 | 8 | 8 | multiple choice | B | 1 | 7.SP,7,b | — | 0.59 (59%) | — |
| 144060112_2 | 6 | 7 | multiple choice | B | 1 | 6.SP,4 | — | 0.96 (96%) | — |
| 144070212 | 29 | 30 | constructed response | — | 2 | 7.EE,4,a | — | 0.615 (calculated) | 1.23 |

### 2016 — [2016-released-items-math-g7.pdf](https://www.nysedregents.org/ei/math/2016/english/2016-released-items-math-g7.pdf)

| Q | Map page | Session | Type | Key | Points | Standard | Cluster | Subscore | Secondary | p_value | Avg points |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 10 | 40 | — | multiple choice | D | 1 | CCSS.Math.Content.7.NS.A.2c | The Number System | — | — | 0.47 | — |
| 27 | 40 | — | multiple choice | A | 1 | CCSS.Math.Content.7.NS.A.1c | The Number System | — | — | 0.67 | — |
| 39 | 41 | — | multiple choice | D | 1 | CCSS.Math.Content.7.RP.A.2a | Ratios and Proportional Relationships | — | — | 0.35 | — |
| 53 | 41 | — | constructed response | — | 2 | CCSS.Math.Content.7.RP.A.3 | Ratios and Proportional Relationships | — | — | 0.44 | 0.88 |
| 54 | 41 | — | constructed response | — | 2 | CCSS.Math.Content.7.EE.B.4a | Expressions and Equations | — | — | 0.58 | 1.16 |

### 2017 — [2017-released-items-math-g7crp3.pdf](https://www.nysedregents.org/ei/math/2017/english/2017-released-items-math-g7crp3.pdf)

| Q | Map page | Session | Type | Key | Points | Standard | Cluster | Subscore | Secondary | p_value | Avg points |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 50 | — | multiple choice | C | 1 | CCSS.Math.Content.7.NS.A.1b | The Number System | — | — | 0.76 | — |
| 39 | 51 | — | multiple choice | B | 1 | CCSS.Math.Content.7.G.B.4 | Geometry | — | — | 0.48 | — |
| 50 | 52 | — | multiple choice | A | 1 | CCSS.Math.Content.7.NS.A.2c | The Number System | — | — | 0.62 | — |
| 53 | 52 | — | constructed response | — | 2 | CCSS.Math.Content.7.EE.B.3 | Expressions and Equations | — | — | 0.48 | 0.95 |
| 55 | 52 | — | constructed response | — | 2 | CCSS.Math.Content.7.SP.C.6 | Statistics and Probability | — | — | 0.52 | 1.05 |

### 2018 — [2018-released-items-math-g7.pdf](https://www.nysedregents.org/ei/math/2018/english/2018-released-items-math-g7.pdf)

| Q | Map page | Session | Type | Key | Points | Standard | Cluster | Subscore | Secondary | p_value | Avg points |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 37 | 1 | multiple choice | B | 1 | CCSS.Math.Content.7.NS.A.2d | The Number System | — | — | 0.83 | — |
| 6 | 37 | 1 | multiple choice | B | 1 | CCSS.Math.Content.7.SP.C.7b | Statistics and Probability | — | — | 0.51 | — |
| 30 | 37 | 1 | multiple choice | B | 1 | CCSS.Math.Content.7.SP.C.6 | Statistics and Probability | — | — | 0.58 | — |
| 43 | 38 | 2 | constructed response | — | 2 | CCSS.Math.Content.7.EE.B.4b | Expressions and Equations | — | — | 0.43 | 0.86 |
| 46 | 38 | 2 | constructed response | — | 2 | CCSS.Math.Content.7.EE.B.4a | Expressions and Equations | — | — | 0.34 | 0.68 |

### 2019 — [2019-released-items-math-g7.pdf](https://www.nysedregents.org/ei/math/2019/english/2019-released-items-math-g7.pdf)

| Q | Map page | Session | Type | Key | Points | Standard | Cluster | Subscore | Secondary | p_value | Avg points |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2 | 35 | 1 | multiple choice | B | 1 | CCSS.Math.Content.7.NS.A.2d | The Number System | — | — | 0.84 | — |
| 4 | 35 | 1 | multiple choice | A | 1 | CCSS.Math.Content.7.G.B.4 | Geometry | — | — | 0.47 | — |
| 40 | 36 | 2 | multiple choice | C | 1 | CCSS.Math.Content.7.EE.B.4a | Expressions and Equations | — | — | 0.44 | — |
| 42 | 36 | 2 | constructed response | — | 2 | CCSS.Math.Content.7.RP.A.3 | Ratios and Proportional Relationships | — | — | 0.4 | 0.8 |
| 47 | 36 | 2 | constructed response | — | 2 | CCSS.Math.Content.7.RP.A.2c | Ratios and Proportional Relationships | — | — | 0.36 | 0.72 |

### 2021 — [2021-released-items-math-g7.pdf](https://www.nysedregents.org/ei/math/2021/english/2021-released-items-math-g7.pdf)

| Q | Map page | Session | Type | Key | Points | Standard | Cluster | Subscore | Secondary | p_value | Avg points |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 24 | 1 | multiple choice | A | 1 | CCSS.Math.Content.7.EE.B.4a | Expressions and Equations | Expressions and Equations | — | — | — |
| 10 | 24 | 1 | multiple choice | D | 1 | CCSS.Math.Content.7.RP.A.3 | Ratios and Proportional Relationships | Ratios and Proportional Relationships | — | — | — |
| 16 | 24 | 1 | multiple choice | C | 1 | CCSS.Math.Content.7.EE.A.1 | Expressions and Equations | Expressions and Equations | — | — | — |
| 18 | 24 | 1 | multiple choice | A | 1 | CCSS.Math.Content.7.EE.B.3 | Expressions and Equations | Expressions and Equations | — | — | — |
| 21 | 24 | 1 | multiple choice | C | 1 | CCSS.Math.Content.7.NS.A.1c | The Number System | The Number System | — | — | — |

### 2022 — [2022-released-items-math-g7.pdf](https://www.nysedregents.org/ei/math/2022/english/2022-released-items-math-g7.pdf)

| Q | Map page | Session | Type | Key | Points | Standard | Cluster | Subscore | Secondary | p_value | Avg points |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 33 | 1 | multiple choice | D | 1 | CCSS.Math.Content.7.SP.C.5 | Statistics and Probability | — | — | 0.75 | — |
| 11 | 33 | 1 | multiple choice | C | 1 | CCSS.Math.Content.7.RP.A.2c | Ratios and Proportional Relationships | — | — | 0.54 | — |
| 36 | 34 | 2 | multiple choice | A | 1 | CCSS.Math.Content.7.EE.B.3 | Expressions and Equations | — | — | 0.81 | — |
| 37 | 34 | 2 | multiple choice | A | 1 | CCSS.Math.Content.7.RP.A.1 | Ratios and Proportional Relationships | — | — | 0.52 | — |
| 43 | 34 | 2 | constructed response | — | 2 | CCSS.Math.Content.7.RP.A.2b | Ratios and Proportional Relationships | — | — | 0.81 | 1.63 |

### 2023 — [2023-released-items-math-g7.pdf](https://www.nysedregents.org/ei/math/2023/2023-released-items-math-g7.pdf)

| Q | Map page | Session | Type | Key | Points | Standard | Cluster | Subscore | Secondary | p_value | Avg points |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2 | 35 | 1 | multiple choice | D | 1 | NGLS.Math.Content.NY-7.EE.3 | Expressions and Equations | Expressions and Equations | — | 0.78 | — |
| 23 | 35 | 1 | multiple choice | D | 1 | NGLS.Math.Content.NY-7.RP.3 | Ratios and Proportional Relationships | Ratios and Proportional Relationships | — | 0.59 | — |
| 36 | 35 | 2 | multiple choice | B | 1 | NGLS.Math.Content.NY-7.NS.1b | The Number System | The Number System | — | 0.82 | — |
| 41 | 35 | 2 | constructed response | — | 1 | NGLS.Math.Content.NY-7.EE.1 | Expressions and Equations | Expressions and Equations | — | 0.36 | 0.36 |
| 44 | 35 | 2 | constructed response | — | 2 | NGLS.Math.Content.NY-7.SP.8b | Statistics and Probability | — | — | 0.43 | 0.85 |

### 2024 — [2024-released-items-math-g7.pdf](https://www.nysedregents.org/ei/math/2024/2024-released-items-math-g7.pdf)

| Q | Map page | Session | Type | Key | Points | Standard | Domain | Subscore | Secondary | p_value | Avg points |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 14 | 36 | 1 | multiple choice | C | 1 | NGLS.Math.Content.NY-7.SP.1 | Statistics and Probability | — | — | 0.58 | — |
| 30 | 36 | 1 | multiple choice | A | 1 | NGLS.Math.Content.NY-7.EE.4b | Expressions and Equations | — | — | 0.28 | — |
| 33 | 36 | 2 | multiple choice | D | 1 | NGLS.Math.Content.NY-7.NS.1a | The Number System | — | — | 0.78 | — |
| 37 | 36 | 2 | multiple choice | C | 1 | NGLS.Math.Content.NY-7.EE.1 | Expressions and Equations | — | — | 0.60 | — |
| 46 | 36 | 2 | constructed response | — | 2 | NGLS.Math.Content.NY-7.EE.1 | Expressions and Equations | — | — | 0.38 | 0.76 |

### 2025 — [2025-released-items-math-g7.pdf](https://www.nysedregents.org/ei/math/2025/2025-released-items-math-g7.pdf)

| Q | Map page | Session | Type | Key | Points | Standard | Cluster | Subscore | Secondary | p_value | Avg points |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2 | 37 | 1 | multiple choice | C | 1 | NGLS.Math.Content.NY-7.RP.2a | Ratios and Proportional Relationships | Ratios and Proportional Relationships | — | 0.81 | — |
| 3 | 37 | 1 | multiple choice | B | 1 | NGLS.Math.Content.NY-7.SP.8b | Statistics and Probability | — | — | 0.82 | — |
| 37 | 37 | 2 | multiple choice | D | 1 | NGLS.Math.Content.NY-7.NS.1c | The Number System | The Number System | — | 0.67 | — |
| 47 | 37 | 2 | constructed response | — | 2 | NGLS.Math.Content.NY-7.G.1 | Geometry | — | — | 0.48 | 0.96 |
| 48 | 37 | 2 | constructed response | — | 3 | NGLS.Math.Content.NY-7.RP.3 | Ratios and Proportional Relationships | Ratios and Proportional Relationships | — | 0.54 | 1.62 |

### 2026 — [2026-released-items-math-g7.pdf](https://www.nysedregents.org/ei/math/2026/2026-released-items-math-g7.pdf)

| Q | Map page | Session | Type | Key | Points | Standard | Cluster | Subscore | Secondary | p_value | Avg points |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 12 | 38 | 1 | multiple choice | C | 1 | NGLS.Math.Content.NY-7.RP.3 | Ratios and Proportional Relationships | Ratios and Proportional Relationships | — | 0.45 | — |
| 25 | 38 | 1 | multiple choice | B | 1 | NGLS.Math.Content.NY-7.EE.3 | Expressions and Equations | Expressions and Equations | — | 0.37 | — |
| 32 | 38 | 1 | multiple choice | C | 1 | NGLS.Math.Content.NY-7.EE.1 | Expressions and Equations | Expressions and Equations | — | 0.62 | — |
| 37 | 38 | 2 | multiple choice | B | 1 | NGLS.Math.Content.NY-7.G.1 | Geometry | — | — | 0.71 | — |
| 43 | 38 | 2 | constructed response | — | 2 | NGLS.Math.Content.NY-7.EE.3 | Expressions and Equations | Expressions and Equations | NGLS.Math.Content.NY-7.RP.3 | 0.51 | 1.02 |
