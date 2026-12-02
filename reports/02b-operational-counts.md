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
| 2023 | Technical report, Table G11 | 163-166 [151-154] | Item, Type, Points, Standard, Cluster, Subscore Category | 35 | 31 |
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
| 2023 | 35 | 31 | **no**, see below |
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

- Every question counts under its Next Generation standard from `data/crosswalk.json`. Common Core codes count under the Next Generation standard they map to directly (for example 7.RP.A.2b under NY-7.RP.2b) or under the standard a teacher chose on 2026-11-30 (for example 7.SP.C.5 under NY-6.SP.6); `reports/03-crosswalk.md` lists those decisions.
- The rows come in three groups. **Grade 7 standards** lists every Grade 7 standard, including those with no questions. **Grade 6 standards tested on Grade 7 tests** lists the Grade 6 standards with questions: some questions were mapped to a Grade 6 standard as printed, and four Common Core Grade 7 statistics and probability standards moved to Grade 6. **Former standards** are 7.SP.1, 7.SP.2 and 6.SP.4: tested before 2023 and no longer in Grade 7, so they keep their Common Core code.
- † map does not match the test: released count only (– / n).
- ‡ no map published: released count only (– / n).
- **Total** adds the scored count for each year with a usable map and the released count for 2021, 2023 and 2026.
- Summary is a one-sentence summary written for this project (`data/standards.json`), not NYSED's wording.
- The six Grade 3 codes in the 2023 map are excluded and not counted.

| Group | Standards | Released questions | Total |
|---|---|---|---|
| Grade 7 standards | 37 | 391 | 520 |
| Grade 6 standards tested on Grade 7 tests | 9 | 32 | 43 |
| Former standards | 3 | 12 | 23 |
| **All** | 49 | 435 | 586 |

### Grade 7 standards

| Standard | Summary | 2013 | 2014 | 2015 | 2016 | 2017 | 2018 | 2019 | 2021 † | 2022 | 2023 † | 2024 | 2025 | 2026 ‡ | Total |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| NY-7.RP.1 | Find unit rates when the ratios involve fractions. | 2 / 2 | 3 / 2 | 3 / 2 | 3 / 2 | 2 / 2 | 2 / 1 | 3 / 3 | – / 2 | 2 / 2 | – / 1 | 3 / 2 | 2 / 2 | – / 2 | 30 |
| NY-7.RP.2 | Recognize and represent proportional relationships between two quantities. |  |  |  |  | 1 / 1 |  |  |  |  |  |  |  |  | 1 |
| NY-7.RP.2a | Decide whether two quantities are proportional. | 1 / 0 | 1 / 1 |  | 3 / 2 | 1 / 1 | 1 / 1 | 1 / 1 | – / 1 |  | – / 1 | 1 / 0 | 2 / 2 | – / 2 | 15 |
| NY-7.RP.2b | Find the constant of proportionality in tables, graphs, equations, diagrams, and words. | 3 / 1 | 2 / 0 | 2 / 2 | 1 / 1 | 1 / 1 | 2 / 1 | 1 / 1 | – / 1 | 3 / 3 | – / 2 | 2 / 2 | 2 / 1 | – / 2 | 24 |
| NY-7.RP.2c | Write an equation for a proportional relationship. |  | 2 / 2 | 1 / 1 | 1 / 1 |  |  | 2 / 2 |  | 1 / 1 | – / 2 | 2 / 2 | 1 / 1 | – / 2 | 14 |
| NY-7.RP.2d | Explain what a point on a proportional graph means, especially (0, 0) and (1, r). | 2 / 1 | 1 / 0 | 1 / 1 |  | 1 / 1 | 1 / 1 |  |  | 1 / 0 |  |  | 2 / 1 | – / 2 | 11 |
| NY-7.RP.3 | Solve multistep ratio and percent problems such as tax, tips, discounts, and percent change. | 7 / 3 | 7 / 6 | 8 / 3 | 7 / 5 | 6 / 6 | 4 / 3 | 4 / 3 | – / 3 | 4 / 3 | – / 4 | 4 / 4 | 2 / 1 | – / 2 | 62 |
| NY-7.NS.1 | Add and subtract rational numbers and show it on a number line. |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| NY-7.NS.1a | Describe situations where opposite quantities combine to make zero. | 1 / 0 |  | 1 / 1 |  | 1 / 1 | 1 / 1 | 2 / 2 | – / 2 |  |  | 1 / 1 | 2 / 1 | – / 1 | 12 |
| NY-7.NS.1b | Understand adding rational numbers as distance and direction on a number line. | 1 / 0 |  | 1 / 0 |  | 1 / 1 |  |  |  | 1 / 1 | – / 2 |  | 1 / 1 | – / 1 | 8 |
| NY-7.NS.1c | Understand subtraction as adding the opposite and distance as absolute value of a difference. |  |  |  | 1 / 1 | 1 / 1 | 1 / 1 | 1 / 1 | – / 1 | 2 / 2 |  | 2 / 1 | 1 / 1 |  | 10 |
| NY-7.NS.1d | Use properties of operations to add and subtract rational numbers. | 1 / 1 | 2 / 1 | 1 / 1 | 1 / 1 |  | 1 / 1 |  |  |  | – / 1 | 2 / 2 | 1 / 1 |  | 10 |
| NY-7.NS.2 | Multiply and divide rational numbers. |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| NY-7.NS.2a | Understand the rules for multiplying signed numbers and interpret products in context. | 2 / 0 | 1 / 0 | 1 / 1 |  | 1 / 1 |  |  |  |  |  |  | 1 / 1 |  | 6 |
| NY-7.NS.2b | Understand dividing integers and where the negative sign can go in a quotient. |  |  |  | 1 / 1 |  |  |  |  | 1 / 1 |  |  |  | – / 1 | 3 |
| NY-7.NS.2c | Use properties of operations to multiply and divide rational numbers. | 1 / 0 |  |  | 2 / 2 | 1 / 1 |  | 1 / 1 |  |  | – / 1 | 1 / 1 | 1 / 1 | – / 3 | 11 |
| NY-7.NS.2d | Convert a fraction to a decimal by long division; decimals terminate or repeat. |  | 1 / 1 | 2 / 1 |  | 2 / 2 | 1 / 1 | 1 / 1 | – / 1 | 1 / 0 |  |  |  |  | 9 |
| NY-7.NS.3 | Solve real-world problems using all four operations with rational numbers. | 5 / 0 | 5 / 2 | 7 / 6 | 4 / 4 | 5 / 3 | 4 / 4 | 3 / 2 | – / 2 | 3 / 2 | – / 3 | 4 / 2 | 2 / 1 | – / 3 | 50 |
| NY-7.EE.1 | Add, subtract, factor, and expand linear expressions with rational coefficients. | 4 / 1 | 5 / 3 | 6 / 3 | 5 / 2 | 4 / 4 | 3 / 3 | 2 / 2 | – / 1 | 3 / 3 | – / 1 | 4 / 3 | 3 / 2 | – / 4 | 45 |
| NY-7.EE.2 | Rewrite expressions in different forms to show how quantities are related. | 3 / 1 | 3 / 3 | 2 / 0 | 3 / 2 | 3 / 3 | 1 / 1 | 1 / 1 | – / 1 | 1 / 0 | – / 1 | 1 / 1 | 2 / 2 | – / 1 | 23 |
| NY-7.EE.3 | Solve multi-step problems with rational numbers in any form and check answers by estimating. | 3 / 2 | 3 / 2 | 3 / 2 | 3 / 2 | 4 / 3 | 3 / 2 | 5 / 2 | – / 3 | 4 / 4 | – / 3 | 3 / 1 | 3 / 3 | – / 3 | 43 |
| NY-7.EE.4 | Write and solve simple equations and inequalities for word problems. |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| NY-7.EE.4a | Solve word problems with equations like px + q = r and p(x + q) = r. | 4 / 2 | 4 / 3 | 3 / 1 | 5 / 4 | 3 / 2 | 2 / 2 | 3 / 3 | – / 1 | 2 / 1 | – / 1 | 2 / 2 | 3 / 2 | – / 3 | 36 |
| NY-7.EE.4b | Solve word problems with inequalities like px + q > r and graph the solutions. | 2 / 0 | 3 / 2 | 2 / 2 | 2 / 2 | 2 / 2 | 3 / 2 | 2 / 2 | – / 1 | 2 / 1 | – / 2 | 2 / 2 | 2 / 2 | – / 2 | 27 |
| NY-7.G.1 | Solve scale drawing problems, including actual lengths and areas. | 2 / 0 | 2 / 1 | 1 / 0 | 2 / 1 | 3 / 3 | 2 / 2 | 1 / 1 | – / 1 | 2 / 1 | – / 1 | 1 / 1 | 1 / 1 | – / 2 | 21 |
| NY-7.G.2 | Draw triangles from given angles or sides and decide if the triangle is unique. |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| NY-7.G.3 | Describe the cross-sections from slicing prisms and pyramids parallel or perpendicular to the base. |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| NY-7.G.4 | Use the area and circumference formulas for circles to solve problems. | 3 / 0 | 2 / 1 | 3 / 2 | 2 / 1 | 3 / 2 | 1 / 1 | 1 / 1 | – / 1 |  |  |  |  |  | 16 |
| NY-7.G.5 | Use angle relationships to write and solve equations for an unknown angle. |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| NY-7.G.6 | Solve area, surface area, and volume problems for figures made of triangles, trapezoids, and prisms. |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| NY-7.SP.1 | Make and read box plots, find the interquartile range, and identify outliers. |  |  |  |  |  |  |  |  |  |  | 1 / 1 | 1 / 0 | – / 1 | 3 |
| NY-7.SP.3 | Judge informally how much two data distributions overlap. | 1 / 0 | 1 / 1 |  | 1 / 1 | 1 / 1 | 1 / 1 |  |  |  |  | 1 / 1 | 1 / 1 | – / 1 | 8 |
| NY-7.SP.4 | Compare two populations using measures of center and variability. | 1 / 0 | 1 / 0 | 2 / 1 | 1 / 0 | 1 / 1 |  |  |  | 1 / 1 | – / 1 | 1 / 0 | 1 / 0 | – / 1 | 11 |
| NY-7.SP.8 | Find probabilities of compound events using lists, tables, tree diagrams, and simulation. |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| NY-7.SP.8a | Understand a compound event's probability as the fraction of outcomes where it occurs. |  |  |  | 1 / 1 |  |  |  |  |  | – / 1 | 2 / 1 | 2 / 1 |  | 6 |
| NY-7.SP.8b | Represent sample spaces for compound events and identify the outcomes in an event. |  | 1 / 1 |  |  |  |  |  |  | 1 / 1 | – / 1 |  | 1 / 1 | – / 1 | 5 |
| NY-7.SP.8c | Design and use a simulation to estimate compound event frequencies. |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| **Subtotal** | | **49 / 14** | **50 / 32** | **50 / 30** | **49 / 36** | **48 / 43** | **34 / 29** | **34 / 29** | **– / 22** | **35 / 27** | **– / 29** | **40 / 30** | **40 / 30** | **– / 40** | **520** |

### Grade 6 standards tested on Grade 7 tests

| Standard | Summary | 2013 | 2014 | 2015 | 2016 | 2017 | 2018 | 2019 | 2021 † | 2022 | 2023 † | 2024 | 2025 | 2026 ‡ | Total |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| NY-6.SP.2 | Understand that a quantitative data set has a center, spread, and overall shape. |  | 1 / 1 |  |  |  |  |  |  |  |  | 1 / 1 |  |  | 2 |
| NY-6.SP.3 | Know a measure of center summarizes data in one number and variation describes spread. |  |  |  |  | 1 / 0 |  |  |  | 1 / 1 |  |  |  |  | 2 |
| NY-6.SP.5a | Report the number of observations in a data set. |  |  |  |  |  |  |  |  |  | – / 1 |  | 1 / 1 |  | 2 |
| NY-6.SP.5b | Describe what was measured, how it was measured, and its units. |  |  |  |  |  |  |  |  |  |  |  |  | – / 1 | 1 |
| NY-6.SP.5c | Find range and measures of center and describe patterns and unusual values. |  |  |  |  |  |  | 1 / 1 |  |  | – / 1 |  |  |  | 2 |
| NY-6.SP.6 | Understand probability as a number from 0 to 1 that shows how likely an event is. | 1 / 0 | 1 / 0 | 1 / 1 | 1 / 1 | 1 / 1 | 1 / 1 |  |  | 1 / 1 |  |  |  |  | 7 |
| NY-6.SP.7 | Estimate a simple event's probability from long-run relative frequency, and predict frequencies. | 3 / 1 | 3 / 2 | 3 / 1 | 2 / 2 | 2 / 2 | 1 / 1 | 2 / 2 | – / 1 | 1 / 0 |  |  |  | – / 1 | 19 |
| NY-6.SP.8a | Use a model with equally likely outcomes to find probabilities of simple events. |  |  |  |  | 1 / 1 |  |  |  |  |  |  |  |  | 1 |
| NY-6.SP.8b | Build a probability model from frequencies observed in data from a chance process. | 1 / 0 |  | 1 / 1 |  |  | 2 / 2 | 1 / 0 | – / 1 | 1 / 1 |  |  |  |  | 7 |
| **Subtotal** | | **5 / 1** | **5 / 3** | **5 / 3** | **3 / 3** | **5 / 4** | **4 / 4** | **4 / 3** | **– / 2** | **4 / 3** | **– / 2** | **1 / 1** | **1 / 1** | **– / 2** | **43** |

### Former standards

| Standard | Summary | 2013 | 2014 | 2015 | 2016 | 2017 | 2018 | 2019 | 2021 † | 2022 | 2023 † | 2024 | 2025 | 2026 ‡ | Total |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 6.SP.4 (former) | Former standard: display numerical data in dot plots, histograms, and box plots. | 1 / 0 |  | 1 / 1 |  |  | 1 / 1 |  |  |  |  |  |  |  | 3 |
| 7.SP.1 (former) | Former standard: understand random sampling and why representative samples support inferences. | 1 / 0 | 1 / 0 | 1 / 0 | 1 / 1 | 1 / 1 | 1 / 0 | 1 / 1 | – / 1 | 1 / 0 |  |  |  |  | 9 |
| 7.SP.2 (former) | Former standard: use random samples to draw inferences about a population and gauge variation. | 2 / 0 | 2 / 2 | 1 / 0 | 1 / 1 |  | 1 / 0 | 2 / 1 | – / 1 | 1 / 1 |  |  |  |  | 11 |
| **Subtotal** | | **4 / 0** | **3 / 2** | **3 / 1** | **2 / 2** | **1 / 1** | **3 / 1** | **3 / 2** | **– / 2** | **2 / 1** | **– / 0** | **0 / 0** | **0 / 0** | **– / 0** | **23** |

