# Step 2b: Grade 7 questions per standard, full test and released

How many questions each standard had on the whole Grade 7 Mathematics test each year (the operational item map), next to how many of those questions were released.

Data: `data/operational_items.json` (one row per map row, values as printed), built by `pipeline/06_extract_operational.py`; this report and `reports/02b-crosscheck.json` by `pipeline/07_operational_report.py`.

## Sources and the maps found

- 2013-2015: the item map PDFs already in `data/raw` (they cover the whole test).
- 2016-2025: the yearly *NYS Grades 3-8 English Language Arts and Mathematics Technical Report*, appendix *Operational Item Maps*, table *Mathematics Grade 7 Operational Item Map*. Downloaded by hand into `data/raw/technical-reports/` because www.nysed.gov is unreachable from the pipeline.
- 2016's report is not linked on the index page; the file is on the server under the same naming pattern.
- 2026: no technical report has been published, so only released data exists.
- 2020: no test.

| Year | Map | PDF pages [printed] | Columns as printed | Map rows | Released |
|---|---|---|---|---|---|
| 2013 | ccmath7imrev.pdf (item map) | 1-3 | Question, Type, Points, Standards | 58 | 15 |
| 2014 | ccmath7im14.pdf (item map) | 1-3 | Question, Type, Points, Standard | 58 | 37 |
| 2015 | ccmath7im15.pdf (item map) | 1-3 | Question, Type, Points, Standard, Secondary Standard(s) | 58 | 34 |
| 2016 | Technical report, Table G11 | 167-169 [156-158] | Item, Type, Points, Standard | 54 | 41 |
| 2017 | Technical report, Table G11 | 169-170 [156-157] | Item, Type, Points, Standard | 54 | 48 |
| 2018 | Technical report, Table G11 | 168-169 [155-156] | Item, Type, Points, Standard | 41 | 34 |
| 2019 | Technical report, Table G11 | 170-172 [159-161] | Question, Type, Points, Standard, Cluster, Subscore | 41 | 34 |
| 2021 | Technical report, Table B.11 | 56-58 [51-53] | Question, Type, Points, Standard, Cluster, Subscore | 41 | 26 |
| 2022 | Technical report, Table G11 | 164-166 [153-155] | Question, Type, Points, Standard, Cluster, Subscore | 41 | 31 |
| 2023 | Technical report, Table G11 | 163-166 [151-154] | Item, Type, Points, Standard, Cluster, Subscore Category | 41 | 31 |
| 2024 | Technical report, Table G11 | 149-151 [141-143] | Item, Type, Points, Standard, Cluster, Subscore Category | 41 | 31 |
| 2025 | Technical report, Table G11 | 147-148 [139-140] | Item, Type, Points, Standard, Cluster, Subscore Category | 41 | 31 |
| 2026 | No technical report published |  |  | – | 42 |

Question numbers skip in every map, so a map lists the scored questions only, not every slot in the test booklet. The technical-report maps have no Key or P-value columns. Cluster and Subscore exist only from 2019.

## Scored versus released, per year

| Year | Scored questions in the map | Released questions | Map matches the test? |
|---|---|---|---|
| 2013 | 58 | 15 | yes |
| 2014 | 58 | 37 | yes |
| 2015 | 58 | 34 | yes |
| 2016 | 54 | 41 | yes |
| 2017 | 54 | 48 | yes |
| 2018 | 41 | 34 | yes |
| 2019 | 41 | 34 | yes |
| 2021 | 41 | 26 | **no**, see below |
| 2022 | 41 | 31 | yes |
| 2023 | 41 | 31 | **no**, see below |
| 2024 | 41 | 31 | yes |
| 2025 | 41 | 31 | yes |
| 2026 | no map | 42 | released data only |

## Maps that do not match their test

Both are extracted as printed into `data/operational_items.json` with `map_matches_test: false` and a note. Their scored counts are left out of the tables below (decision, 2026-11-30).

- **2021 (Table B.11, PDF pages 56-58).** The map lists 41 questions in Sessions 1 and 2, including 15 constructed-response questions. The 2021 test was Session 1 only, with 26 multiple-choice questions, all released. Every row equals the 2019 map row in the same position (type, points, standard, cluster, subscore); only the numbering differs (1-41 instead of 2019's 1-48 with gaps). Rows 1-26 match the 26 released 2021 questions exactly (so the cross-check finds no 2021 mismatch); rows 27-41 are the 2019 Session 2, which was not given in 2021.
- **2023 (Table G11, PDF pages 163-166).** Rows 33-38 carry Grade 3 Common Core codes (CCSS.Math.Content.3.OA.A.1, 3.NF.A.2b, 3.MD.C.7d, 3.MD.A.2, 3.G.A.2, 3.OA.D.8). The Grade 7 standards that the released 2023 map gives for Q33-38 appear on rows 39-44 here, so Session 2 looks shifted by six rows. Constructed-response points also differ from the released map. Checked by eye on 2026-11-30: PDF pages 163-166 were rendered as images and all 41 extracted rows match the printed table, including the Grade 3 rows, the shift and the three rows rebuilt from the text layer (Q6, Q30, Q46). The error is in NYSED's PDF, not in the extraction, so 2023 stays on released counts and no row was corrected.

## Cross-check against data/items.json

Rule: every released question should have a map row with the same year, question number and standard (compared exactly as printed). Neither file was changed.

- Checked by question number: 307 released questions (2016-2025).
- Mismatches: **15**, by year: 2023: 15.
- Years where every released question matches: 2016, 2017, 2018, 2019, 2021, 2022, 2024, 2025.
- Not checkable: the 42 released 2026 questions (no map).
- 2013-2015 are checked by standard only (released questions have no question numbers; decision 6): every released standard has at least as many map rows as released questions.

### Mismatches (year, question number, standard)

| Released record | Problem | Released standard | Map standard | Map page |
|---|---|---|---|---|
| grade-7-2023-q33 | standard differs | NGLS.Math.Content.NY-7.RP.1 | CCSS.Math.Content.3.OA.A.1 | 165 |
| grade-7-2023-q34 | standard differs | NGLS.Math.Content.NY-7.SP.8a | CCSS.Math.Content.3.NF.A.2b | 165 |
| grade-7-2023-q35 | standard differs | NGLS.Math.Content.NY-7.EE.3 | CCSS.Math.Content.3.MD.C.7d | 165 |
| grade-7-2023-q36 | standard differs | NGLS.Math.Content.NY-7.NS.1b | CCSS.Math.Content.3.MD.A.2 | 165 |
| grade-7-2023-q37 | standard differs | NGLS.Math.Content.NY-7.EE.4b | CCSS.Math.Content.3.G.A.2 | 165 |
| grade-7-2023-q38 | standard differs | NGLS.Math.Content.NY-7.RP.3 | CCSS.Math.Content.3.OA.D.8 | 165 |
| grade-7-2023-q39 | standard differs | NGLS.Math.Content.NY-7.RP.2b | NGLS.Math.Content.NY-7.RP.1 | 165 |
| grade-7-2023-q40 | standard differs | NGLS.Math.Content.NY-7.NS.3 | NGLS.Math.Content.NY-7.SP.8a | 165 |
| grade-7-2023-q41 | standard differs | NGLS.Math.Content.NY-7.EE.1 | NGLS.Math.Content.NY-7.EE.3 | 165 |
| grade-7-2023-q42 | standard differs | NGLS.Math.Content.NY-7.RP.2c | NGLS.Math.Content.NY-7.NS.1b | 165 |
| grade-7-2023-q44 | standard differs | NGLS.Math.Content.NY-7.SP.8b | NGLS.Math.Content.NY-7.RP.3 | 165 |
| grade-7-2023-q45 | standard differs | NGLS.Math.Content.NY-7.G.1 | NGLS.Math.Content.NY-7.RP.2b | 165 |
| grade-7-2023-q46 | standard differs | NGLS.Math.Content.NY-7.NS.1b | NGLS.Math.Content.NY-7.NS.3 | 165 |
| grade-7-2023-q47 | standard differs | NGLS.Math.Content.NY-7.EE.3 | NGLS.Math.Content.NY-7.EE.1 | 166 |
| grade-7-2023-q48 | standard differs | NGLS.Math.Content.NY-7.RP.3 | NGLS.Math.Content.NY-7.RP.2c | 166 |

### Type or points differences

Not part of the matching rule; listed for information. In 2023-2025 every 2- and 3-point constructed-response question in the released map is printed one point lower in the technical report.

| Released record | Differences | Map page |
|---|---|---|
| grade-7-2023-q42 | points 2 vs map 1 | 165 |
| grade-7-2023-q43 | points 2 vs map 1 | 165 |
| grade-7-2023-q44 | points 2 vs map 1 | 165 |
| grade-7-2023-q45 | points 2 vs map 1 | 165 |
| grade-7-2023-q46 | points 2 vs map 1 | 165 |
| grade-7-2023-q47 | points 2 vs map 1 | 166 |
| grade-7-2023-q48 | points 3 vs map 2 | 166 |
| grade-7-2024-q42 | points 2 vs map 1 | 151 |
| grade-7-2024-q43 | points 2 vs map 1 | 151 |
| grade-7-2024-q44 | points 2 vs map 1 | 151 |
| grade-7-2024-q45 | points 2 vs map 1 | 151 |
| grade-7-2024-q46 | points 2 vs map 1 | 151 |
| grade-7-2024-q47 | points 2 vs map 1 | 151 |
| grade-7-2024-q48 | points 3 vs map 2 | 151 |
| grade-7-2025-q42 | points 2 vs map 1 | 148 |
| grade-7-2025-q43 | points 2 vs map 1 | 148 |
| grade-7-2025-q44 | points 2 vs map 1 | 148 |
| grade-7-2025-q45 | points 2 vs map 1 | 148 |
| grade-7-2025-q46 | points 2 vs map 1 | 148 |
| grade-7-2025-q47 | points 2 vs map 1 | 148 |
| grade-7-2025-q48 | points 3 vs map 2 | 148 |

## Questions per standard by year

Each cell is **scored / released**: questions on the whole test (operational map) and questions released. Primary standard only; a blank cell means none.

- † map does not match the test: released count only (– / n).
- ‡ no map published: released count only (– / n).
- Standards are shown in short form (CCSS.Math.Content.7.NS.A.1d is 7.NS.1d; the 2015 released "7.NS,1,d" is the same code). This is display only; mapping Common Core to Next Generation is step 3, so the two frameworks are in separate tables.
- Grade 6 codes appear because some Grade 7 questions are mapped to them. (The Grade 3 codes in the 2023 map are not shown, because 2023 scored counts are left out.)

### Common Core codes, 2013-2022

| Standard | 2013 | 2014 | 2015 | 2016 | 2017 | 2018 | 2019 | 2021 † | 2022 |
|---|---|---|---|---|---|---|---|---|---|
| 6.SP.2 |  | 1 / 1 |  |  |  |  |  |  |  |
| 6.SP.3 |  |  |  |  | 1 / 0 |  |  |  | 1 / 1 |
| 6.SP.4 | 1 / 0 |  | 1 / 1 |  |  | 1 / 1 |  |  |  |
| 6.SP.5c |  |  |  |  |  |  | 1 / 1 |  |  |
| 7.EE.1 | 4 / 1 | 5 / 3 | 6 / 3 | 5 / 2 | 4 / 4 | 3 / 3 | 2 / 2 | – / 1 | 3 / 3 |
| 7.EE.2 | 3 / 1 | 3 / 3 | 2 / 0 | 3 / 2 | 3 / 3 | 1 / 1 | 1 / 1 | – / 1 | 1 / 0 |
| 7.EE.3 | 3 / 2 | 3 / 2 | 3 / 2 | 3 / 2 | 4 / 3 | 3 / 2 | 5 / 2 | – / 3 | 4 / 4 |
| 7.EE.4a | 4 / 2 | 4 / 3 | 3 / 1 | 5 / 4 | 3 / 2 | 2 / 2 | 3 / 3 | – / 1 | 2 / 1 |
| 7.EE.4b | 2 / 0 | 3 / 2 | 2 / 2 | 2 / 2 | 2 / 2 | 3 / 2 | 2 / 2 | – / 1 | 2 / 1 |
| 7.G.1 | 2 / 0 | 2 / 1 | 1 / 0 | 2 / 1 | 3 / 3 | 2 / 2 | 1 / 1 | – / 1 | 2 / 1 |
| 7.G.4 | 3 / 0 | 2 / 1 | 3 / 2 | 2 / 1 | 3 / 2 | 1 / 1 | 1 / 1 | – / 1 |  |
| 7.NS.1a | 1 / 0 |  | 1 / 1 |  | 1 / 1 | 1 / 1 | 2 / 2 | – / 2 |  |
| 7.NS.1b | 1 / 0 |  | 1 / 0 |  | 1 / 1 |  |  |  | 1 / 1 |
| 7.NS.1c |  |  |  | 1 / 1 | 1 / 1 | 1 / 1 | 1 / 1 | – / 1 | 2 / 2 |
| 7.NS.1d | 1 / 1 | 2 / 1 | 1 / 1 | 1 / 1 |  | 1 / 1 |  |  |  |
| 7.NS.2a | 2 / 0 | 1 / 0 | 1 / 1 |  | 1 / 1 |  |  |  |  |
| 7.NS.2b |  |  |  | 1 / 1 |  |  |  |  | 1 / 1 |
| 7.NS.2c | 1 / 0 |  |  | 2 / 2 | 1 / 1 |  | 1 / 1 |  |  |
| 7.NS.2d |  | 1 / 1 | 2 / 1 |  | 2 / 2 | 1 / 1 | 1 / 1 | – / 1 | 1 / 0 |
| 7.NS.3 | 5 / 0 | 5 / 2 | 7 / 6 | 4 / 4 | 5 / 3 | 4 / 4 | 3 / 2 | – / 2 | 3 / 2 |
| 7.RP.1 | 2 / 2 | 3 / 2 | 3 / 2 | 3 / 2 | 2 / 2 | 2 / 1 | 3 / 3 | – / 2 | 2 / 2 |
| 7.RP.2 |  |  |  |  | 1 / 1 |  |  |  |  |
| 7.RP.2a | 1 / 0 | 1 / 1 |  | 3 / 2 | 1 / 1 | 1 / 1 | 1 / 1 | – / 1 |  |
| 7.RP.2b | 3 / 1 | 2 / 0 | 2 / 2 | 1 / 1 | 1 / 1 | 2 / 1 | 1 / 1 | – / 1 | 3 / 3 |
| 7.RP.2c |  | 2 / 2 | 1 / 1 | 1 / 1 |  |  | 2 / 2 |  | 1 / 1 |
| 7.RP.2d | 2 / 1 | 1 / 0 | 1 / 1 |  | 1 / 1 | 1 / 1 |  |  | 1 / 0 |
| 7.RP.3 | 7 / 3 | 7 / 6 | 8 / 3 | 7 / 5 | 6 / 6 | 4 / 3 | 4 / 3 | – / 3 | 4 / 3 |
| 7.SP.1 | 1 / 0 | 1 / 0 | 1 / 0 | 1 / 1 | 1 / 1 | 1 / 0 | 1 / 1 | – / 1 | 1 / 0 |
| 7.SP.2 | 2 / 0 | 2 / 2 | 1 / 0 | 1 / 1 |  | 1 / 0 | 2 / 1 | – / 1 | 1 / 1 |
| 7.SP.3 | 1 / 0 | 1 / 1 |  | 1 / 1 | 1 / 1 | 1 / 1 |  |  |  |
| 7.SP.4 | 1 / 0 | 1 / 0 | 2 / 1 | 1 / 0 | 1 / 1 |  |  |  | 1 / 1 |
| 7.SP.5 | 1 / 0 | 1 / 0 | 1 / 1 | 1 / 1 | 1 / 1 | 1 / 1 |  |  | 1 / 1 |
| 7.SP.6 | 3 / 1 | 3 / 2 | 3 / 1 | 2 / 2 | 2 / 2 | 1 / 1 | 2 / 2 | – / 1 | 1 / 0 |
| 7.SP.7a |  |  |  |  | 1 / 1 |  |  |  |  |
| 7.SP.7b | 1 / 0 |  | 1 / 1 |  |  | 2 / 2 | 1 / 0 | – / 1 | 1 / 1 |
| 7.SP.8a |  |  |  | 1 / 1 |  |  |  |  |  |
| 7.SP.8b |  | 1 / 1 |  |  |  |  |  |  | 1 / 1 |
| **Total** | **58 / 15** | **58 / 37** | **58 / 34** | **54 / 41** | **54 / 48** | **41 / 34** | **41 / 34** | **– / 26** | **41 / 31** |

### Next Generation codes, 2023-2026

| Standard | 2023 † | 2024 | 2025 | 2026 ‡ |
|---|---|---|---|---|
| NY-6.SP.2 |  | 1 / 1 |  |  |
| NY-6.SP.5a | – / 1 |  | 1 / 1 |  |
| NY-6.SP.5b |  |  |  | – / 1 |
| NY-6.SP.5c | – / 1 |  |  |  |
| NY-6.SP.7 |  |  |  | – / 1 |
| NY-7.EE.1 | – / 1 | 4 / 3 | 3 / 2 | – / 4 |
| NY-7.EE.2 | – / 1 | 1 / 1 | 2 / 2 | – / 1 |
| NY-7.EE.3 | – / 3 | 3 / 1 | 3 / 3 | – / 3 |
| NY-7.EE.4a | – / 1 | 2 / 2 | 3 / 2 | – / 3 |
| NY-7.EE.4b | – / 2 | 2 / 2 | 2 / 2 | – / 2 |
| NY-7.G.1 | – / 1 | 1 / 1 | 1 / 1 | – / 2 |
| NY-7.NS.1a |  | 1 / 1 | 2 / 1 | – / 1 |
| NY-7.NS.1b | – / 2 |  | 1 / 1 | – / 1 |
| NY-7.NS.1c |  | 2 / 1 | 1 / 1 |  |
| NY-7.NS.1d | – / 1 | 2 / 2 | 1 / 1 |  |
| NY-7.NS.2a |  |  | 1 / 1 |  |
| NY-7.NS.2b |  |  |  | – / 1 |
| NY-7.NS.2c | – / 1 | 1 / 1 | 1 / 1 | – / 3 |
| NY-7.NS.3 | – / 3 | 4 / 2 | 2 / 1 | – / 3 |
| NY-7.RP.1 | – / 1 | 3 / 2 | 2 / 2 | – / 2 |
| NY-7.RP.2a | – / 1 | 1 / 0 | 2 / 2 | – / 2 |
| NY-7.RP.2b | – / 2 | 2 / 2 | 2 / 1 | – / 2 |
| NY-7.RP.2c | – / 2 | 2 / 2 | 1 / 1 | – / 2 |
| NY-7.RP.2d |  |  | 2 / 1 | – / 2 |
| NY-7.RP.3 | – / 4 | 4 / 4 | 2 / 1 | – / 2 |
| NY-7.SP.1 |  | 1 / 1 | 1 / 0 | – / 1 |
| NY-7.SP.3 |  | 1 / 1 | 1 / 1 | – / 1 |
| NY-7.SP.4 | – / 1 | 1 / 0 | 1 / 0 | – / 1 |
| NY-7.SP.8a | – / 1 | 2 / 1 | 2 / 1 |  |
| NY-7.SP.8b | – / 1 |  | 1 / 1 | – / 1 |
| **Total** | **– / 31** | **41 / 31** | **41 / 31** | **– / 42** |
