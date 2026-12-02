# Step 3: standards reference and crosswalk

Built by `pipeline/08_standards.py` (data/standards.json), `pipeline/09_crosswalk.py` (data/crosswalk.json) and `pipeline/10_apply_crosswalk.py` (the Next Generation fields on every record); checked by `pipeline/validate_crosswalk.py`, which runs in CI. This report: `pipeline/11_crosswalk_report.py`.

## Summary

- **119 distinct codes** are printed in `data/items.json` and `data/operational_items.json` (primary and secondary, every printed style). Every one has a crosswalk entry.
- **48 standards** in `data/standards.json`: all 37 Grade 7 standards and sub-standards, plus 11 Grade 6 ones that the data uses.
- **Teacher decisions (2026-11-30):** 12 Common Core standards had no clean Next Generation equivalent. A teacher reviewed them: 9 now map to a chosen Next Generation standard and 3 are kept as former standards. They cover 66 released questions and 108 operational map rows (primary or secondary).
- **Former standards:** 12 released questions and 24 operational map rows have a former standard as their primary code (`former_standard` true).
- **Waiting on review: 0 standards.** `needs_review` is false on every record.

| match_type | Printed codes | Distinct standards | Meaning |
|---|---|---|---|
| same | 32 | 32 | already a Next Generation code |
| direct | 56 | 26 | Common Core code whose Next Generation standard has the same number and, per NYSED's crosswalk, the same content |
| teacher_decision | 20 | 9 | no clean equivalent; a teacher chose the Next Generation standard (decision_date 2026-11-30) |
| former | 5 | 3 | tested before 2023 and no longer in Grade 7; kept under its Common Core code, ngls_code null |
| excluded | 6 | 6 | Grade 3 codes printed in the 2023 technical-report map, which does not match its test; not counted anywhere |

A printed code is one spelling as it appears in a PDF, so one standard can have up to three printed codes (for example `CCSS.Math.Content.7.RP.A.2b`, `7.RP.2b` and `7.RP,2,b`). Every spelling of a standard always gets the same match_type.

## Sources

NYSED's own documents, saved by hand in `data/raw/standards/` (www.nysed.gov is not reachable from the pipeline) and listed in `data/manifest.json`:

- Grade 7 crosswalk: https://www.nysed.gov/sites/default/files/programs/curriculum-instruction/nys-math-standards-grade-7-crosswalk.pdf
- Grade 6 crosswalk: https://www.nysed.gov/sites/default/files/programs/curriculum-instruction/nys-math-standards-grade-6-crosswalk.pdf
- NYS Next Generation Mathematics Learning Standards (P-12): https://www.nysed.gov/sites/default/files/programs/curriculum-instruction/nys-next-generation-mathematics-p-12-standards.pdf

Both crosswalks print the NYS P-12 Common Core (CCLS) standard beside the Next Generation standard. Every page is footed "NYSED Grade 7 Draft" / "NYSED Grade 6 Draft". The Next Generation text in `data/standards.json` comes from the final P-12 document, not from the draft crosswalk; where the two differ, it is in small wording (for example "organized list" in the crosswalk, "organized lists" in the standards). NYSED also publishes a Grade 7 "snapshot" (https://www.nysed.gov/sites/default/files/programs/curriculum-instruction/nys-math-standards-grade-7-snapshot.pdf); it was not downloaded or used, because the crosswalk prints both texts in full, which is what the comparison needs.

## How each code was classified

- **same**: a `NGLS.Math.Content.NY-…` code. ngls_code is its short form (NY-7.RP.2b).
- **direct**: a Common Core code is direct only if two things hold. First, a Next Generation standard exists with the same domain, number and letter once the cluster letter is removed (7.RP.A.2b becomes 7.RP.2b, which matches NY-7.RP.2b). Second, the crosswalk shows the two statements cover the same content. Changes that do not alter what is assessed are allowed: an example moved into "e.g.", a new clarifying note, or a synonym such as "real-life" for "real-world". Each direct entry's `note` says what changed.
- **teacher_decision** and **former**: everything else. NYSED removed the standard, or rewrote the statement so that it assesses something different (content added, dropped or narrowed). These twelve standards were left unmapped in step 3 and put on a review list; a teacher reviewed the list and decided each one on 2026-11-30 (next section). No Next Generation code was assigned to them without that decision.
- 7.EE.B.4 (the secondary standard of 2017 Q16) is the parent standard and maps directly to NY-7.EE.4, as the brief says.
- **excluded**: the six Grade 3 codes on rows 33-38 of the 2023 technical-report map (decision of 2026-11-29). Not in standards.json and not in any count.

## The teacher's decisions

Step 3 put 12 Common Core standards on a review list. A teacher reviewed the list and decided each one on 2026-11-30; the project owner sent the decisions on 2026-12-02. They are recorded in `pipeline/09_crosswalk.py` (DECISIONS and TEACHER_TARGETS), so a rebuild keeps them. Each decision is one of three:

1. **Same-numbered Next Generation standard** (match_type teacher_decision): the questions still fit the new standard.
2. **A Grade 6 standard** (match_type teacher_decision): NYSED moved the content to Grade 6.
3. **Former standard** (match_type former): tested before 2023 and no longer in Grade 7. The questions stay visible under their Common Core code and carry `former_standard` true when it is their primary code.

A decision applies to every question printed with that code. The questions are listed so a sample can be opened: "question p." is the page of the released PDF (2013-2015); "map p." is the page of the map to the standards at the end of that year's released PDF, where the question number leads to the question.

| # | Common Core | Decision | What changed (NYSED crosswalk) | Released questions | Operational rows |
|---|---|---|---|---|---|
| 1 | 7.EE.4b | NY-7.EE.4b (same number) | Next Generation adds the ≥ and ≤ inequality forms and graphing on a number line; Common Core had only > and <. | 14 | 20 |
| 2 | 7.G.4 | NY-7.G.4 (same number) | Next Generation drops 'give an informal derivation of the relationship between circumference and area' and says 'Apply' instead of 'Know'. | 9 | 16 |
| 3 | 7.SP.1 | former standard | Standard removed from Grade 7 (crosswalk: 'STANDARD REMOVED'); NY-7.SP.1 is now a different standard (box plots). | 4 | 9 |
| 4 | 7.SP.2 | former standard | Standard removed from Grade 7 (crosswalk: 'STANDARD REMOVED'). | 6 | 12 |
| 5 | 7.SP.3 | NY-7.SP.3 (same number) | Next Generation drops 'measuring the difference between the centers by expressing it as a multiple of a measure of variability'. | 4 | 5 |
| 6 | 7.SP.4 | NY-7.SP.4 (same number) | Next Generation extends to 'random samples or populations' and its note limits variability to range and interquartile range. | 3 | 7 |
| 7 | 7.SP.5 | NY-6.SP.6 (Grade 6) | Standard removed from Grade 7 (crosswalk: 'STANDARD REMOVED'); the Grade 6 crosswalk lists a new NY-6.SP.6 with nearly the same wording. | 5 | 7 |
| 8 | 7.SP.6 | NY-6.SP.7 (Grade 6) | Standard removed from Grade 7 (crosswalk: 'STANDARD REMOVED'); the Grade 6 crosswalk lists a new NY-6.SP.7 with nearly the same wording, for simple events. | 12 | 19 |
| 9 | 7.SP.7a | NY-6.SP.8a (Grade 6) | Standard removed from Grade 7 (crosswalk: 'STANDARD REMOVED'); the Grade 6 crosswalk lists a new NY-6.SP.8a with similar wording, for simple events. | 2 | 1 |
| 10 | 7.SP.7b | NY-6.SP.8b (Grade 6) | Standard removed from Grade 7 (crosswalk: 'STANDARD REMOVED'); the Grade 6 crosswalk lists a new NY-6.SP.8b with the same wording. | 5 | 7 |
| 11 | 6.SP.4 | former standard | Next Generation drops box plots from the displays (box plots are now NY-7.SP.1). | 2 | 3 |
| 12 | 6.SP.5c | NY-6.SP.5c (same number) | Next Generation replaces interquartile range and mean absolute deviation with the range, and adds median/mean/mode in a note. | 1 | 2 |

### 1. 7.EE.4b: NY-7.EE.4b (same number)

**Why it needed a decision:** Next Generation adds the ≥ and ≤ inequality forms and graphing on a number line; Common Core had only > and <.

| Common Core (NYS P-12 CCLS) | Next Generation |
|---|---|
| **7.EE.4b** Solve word problems leading to inequalities of the form px + q > r or px + q < r, where p, q, and r are specific rational numbers. Graph the solution set of the inequality and interpret it in the context of the problem. For example: As a salesperson, you are paid $50 per week plus $3 per sale. This week you want your pay to be at least $100. Write an inequality for the number of sales you need to make, and describe the solutions. (Grade 7 crosswalk, page 6) | **NY-7.EE.4b** Solve word problems leading to inequalities of the form px + q > r, px + q ≥ r, px + q ≤ r, or px + q < r, where p, q, and r are rational numbers. Graph the solution set of the inequality on the number line and interpret it in the context of the problem. e.g., As a salesperson, you are paid $50 per week plus $3 per sale. This week you want your pay to be at least $100. Write an inequality for the number of sales you need to make, and describe the solutions. Note: The words leading to in the standard may require students to simplify or combine like terms on the same side of the equation before it is in the form stated in the standard. |

**Released questions: 14** (14 primary, 0 secondary). **Operational map rows: 20** (full-test counts, all years).

Questions: 2014 item 124070037_1 [question p. 5]; 2014 item 134070406_1 [question p. 28]; 2015 item 144070071_4 [question p. 19]; 2015 item 144070213 [question p. 24]; 2016 Q8 [map p. 40]; 2016 Q20 [map p. 40]; 2017 Q11 [map p. 50]; 2017 Q42 [map p. 51]; 2018 Q38 [map p. 38]; 2018 Q43 [map p. 38]; 2019 Q29 [map p. 35]; 2019 Q38 [map p. 36]; 2021 Q22 = 2019 Q29 [map p. 24]; 2022 Q34 [map p. 34].

### 2. 7.G.4: NY-7.G.4 (same number)

**Why it needed a decision:** Next Generation drops 'give an informal derivation of the relationship between circumference and area' and says 'Apply' instead of 'Know'.

| Common Core (NYS P-12 CCLS) | Next Generation |
|---|---|
| **7.G.4** Know the formulas for the area and circumference of a circle and use them to solve problems; give an informal derivation of the relationship between the circumference and area of a circle. (Grade 7 crosswalk, page 7) | **NY-7.G.4** Apply the formulas for the area and circumference of a circle to solve problems. Note: Students in grade 7 are not expected to calculate the radius of a circle given its area. |

**Released questions: 9** (9 primary, 0 secondary). **Operational map rows: 16** (full-test counts, all years).

Questions: 2014 item 134070508 [question p. 78]; 2015 item 134070408_1 [question p. 16]; 2015 item 144070086_2 [question p. 17]; 2016 Q56 [map p. 41]; 2017 Q39 [map p. 51]; 2017 Q45 [map p. 52]; 2018 Q2 [map p. 37]; 2019 Q4 [map p. 35]; 2021 Q4 = 2019 Q4 [map p. 24].

### 3. 7.SP.1: former standard

**Why it needed a decision:** Standard removed from Grade 7 (crosswalk: 'STANDARD REMOVED'); NY-7.SP.1 is now a different standard (box plots).

| Common Core (NYS P-12 CCLS) | Next Generation |
|---|---|
| **7.SP.1** Understand that statistics can be used to gain information about a population by examining a sample of the population; generalizations about a population from a sample are valid only if the sample is representative of that population. Understand that random sampling tends to produce representative samples and support valid inferences. (Grade 7 crosswalk, page 9) | **NY-7.SP.1** (a different standard) Construct and interpret box-plots, find the interquartile range, and determine if a data point is an outlier. Note: Students in grade 7 are not expected to construct box-plots that include outliers in the data, but students are expected to interpret box-plots that may contain outliers. |

**Released questions: 4** (4 primary, 0 secondary). **Operational map rows: 9** (full-test counts, all years).

Questions: 2016 Q12 [map p. 40]; 2017 Q37 [map p. 51]; 2019 Q30 [map p. 35]; 2021 Q23 = 2019 Q30 [map p. 24].

### 4. 7.SP.2: former standard

**Why it needed a decision:** Standard removed from Grade 7 (crosswalk: 'STANDARD REMOVED').

| Common Core (NYS P-12 CCLS) | Next Generation |
|---|---|
| **7.SP.2** Use data from a random sample to draw inferences about a population with an unknown characteristic of interest. Generate multiple samples (or simulated samples) of the same size to gauge the variation in estimates or predictions. For example, estimate the mean word length in a book by randomly sampling words from the book; predict the winner of a school election based on randomly sampled survey data. Gauge how far off the estimate or prediction might be. (Grade 7 crosswalk, page 9) | Crosswalk: STANDARD REMOVED. |

**Released questions: 6** (6 primary, 0 secondary). **Operational map rows: 12** (full-test counts, all years).

Questions: 2014 item 134070034_4 [question p. 15]; 2014 item 134070035_4 [question p. 56]; 2016 Q55 [map p. 41]; 2019 Q45 [map p. 36]; 2021 Q19 [map p. 24]; 2022 Q41 [map p. 34].

### 5. 7.SP.3: NY-7.SP.3 (same number)

**Why it needed a decision:** Next Generation drops 'measuring the difference between the centers by expressing it as a multiple of a measure of variability'.

| Common Core (NYS P-12 CCLS) | Next Generation |
|---|---|
| **7.SP.3** Informally assess the degree of visual overlap of two numerical data distributions with similar variabilities, measuring the difference between the centers by expressing it as a multiple of a measure of variability. For example, the mean height of players on the basketball team is 10 cm greater than the mean height of players on the soccer team, about twice the variability (mean absolute deviation) on either team; on a dot plot, the separation between the two distributions of heights is noticeable. (Grade 7 crosswalk, page 10) | **NY-7.SP.3** Informally assess the degree of visual overlap of two quantitative data distributions. |

**Released questions: 4** (4 primary, 0 secondary). **Operational map rows: 5** (full-test counts, all years).

Questions: 2014 item 134070087_2 [question p. 19]; 2016 Q9 [map p. 40]; 2017 Q34 [map p. 51]; 2018 Q28 [map p. 37].

### 6. 7.SP.4: NY-7.SP.4 (same number)

**Why it needed a decision:** Next Generation extends to 'random samples or populations' and its note limits variability to range and interquartile range.

| Common Core (NYS P-12 CCLS) | Next Generation |
|---|---|
| **7.SP.4** Use measures of center and measures of variability for numerical data from random samples to draw informal comparative inferences about two populations. For example, decide whether the words in a chapter of a seventh-grade science book are generally longer than the words in a chapter of a fourth-grade science book. (Grade 7 crosswalk, page 10) | **NY-7.SP.4** Use measures of center and measures of variability for quantitative data from random samples or populations to draw informal comparative inferences about the populations. Note: Measures of center are mean, median, and mode. The measures of variation include range and the interquartile range. |

**Released questions: 3** (3 primary, 0 secondary). **Operational map rows: 7** (full-test counts, all years).

Questions: 2015 item 144070104_3 [question p. 20]; 2017 Q26 [map p. 51]; 2022 Q35 [map p. 34].

### 7. 7.SP.5: NY-6.SP.6 (Grade 6)

**Why it needed a decision:** Standard removed from Grade 7 (crosswalk: 'STANDARD REMOVED'); the Grade 6 crosswalk lists a new NY-6.SP.6 with nearly the same wording.

| Common Core (NYS P-12 CCLS) | Next Generation |
|---|---|
| **7.SP.5** Understand that the probability of a chance event is a number between 0 and 1 that expresses the likelihood of the event occurring. Larger numbers indicate greater likelihood. A probability near 0 indicates an unlikely event, a probability around 1/2 indicates an event that is neither unlikely nor likely, and a probability near 1 indicates a likely event. (Grade 7 crosswalk, page 11) | Chosen: **NY-6.SP.6** Understand that the probability of a chance event is a number between 0 and 1 inclusive, that expresses the likelihood of the event occurring. Larger numbers indicate greater likelihood. A probability near 0 indicates an unlikely event, a probability around ½ indicates an event that is neither unlikely nor likely, and a probability near 1 indicates a likely event. |

**Released questions: 5** (5 primary, 0 secondary). **Operational map rows: 7** (full-test counts, all years).

Questions: 2015 item 134070414_3 [question p. 22]; 2016 Q16 [map p. 40]; 2017 Q22 [map p. 50]; 2018 Q34 [map p. 38]; 2022 Q1 [map p. 33].

### 8. 7.SP.6: NY-6.SP.7 (Grade 6)

**Why it needed a decision:** Standard removed from Grade 7 (crosswalk: 'STANDARD REMOVED'); the Grade 6 crosswalk lists a new NY-6.SP.7 with nearly the same wording, for simple events.

| Common Core (NYS P-12 CCLS) | Next Generation |
|---|---|
| **7.SP.6** Approximate the probability of a chance event by collecting data on the chance process that produces it and observing its long-run relative frequency, and predict the approximate relative frequency given the probability. For example, when rolling a number cube 600 times, predict that a 3 or 6 would be rolled roughly 200 times, but probably not exactly 200 times. (Grade 7 crosswalk, page 11) | Chosen: **NY-6.SP.7** Approximate the probability of a simple event by collecting data on the chance process that produces it and observing its long-run relative frequency, and predict the approximate relative frequency given the probability. e.g., When rolling a number cube 600 times, predict that a 3 or 6 would be rolled roughly 200 times, but probably not exactly 200 times. Note: Compound events are introduced in grade 7. |

**Released questions: 12** (12 primary, 0 secondary). **Operational map rows: 19** (full-test counts, all years).

Questions: 2013 item 134070096_3 [question p. 4]; 2014 item 134070099_1 [question p. 51]; 2014 item 134070417_1 [question p. 23]; 2015 item 144070112_3 [question p. 15]; 2016 Q36 [map p. 40]; 2016 Q52 [map p. 41]; 2017 Q51 [map p. 52]; 2017 Q55 [map p. 52]; 2018 Q30 [map p. 37]; 2019 Q31 [map p. 35]; 2019 Q37 [map p. 36]; 2021 Q24 = 2019 Q31 [map p. 24].

### 9. 7.SP.7a: NY-6.SP.8a (Grade 6)

**Why it needed a decision:** Standard removed from Grade 7 (crosswalk: 'STANDARD REMOVED'); the Grade 6 crosswalk lists a new NY-6.SP.8a with similar wording, for simple events.

| Common Core (NYS P-12 CCLS) | Next Generation |
|---|---|
| **7.SP.7a** Develop a uniform probability model by assigning equal probability to all outcomes, and use the model to determine probabilities of events. For example, if a student is selected at random from a class find the probability that Jane will be selected and the probability that a girl will be selected. (Grade 7 crosswalk, page 12) | Chosen: **NY-6.SP.8a** Develop a uniform probability model by assigning equal probability to all outcomes, and use the model to determine probabilities of simple events. e.g., The probability of rolling a six-sided fair number cube and landing on a 2 is 1/6. The probability of landing on an even number is 3/6. |

**Released questions: 2** (1 primary, 1 secondary). **Operational map rows: 1** (full-test counts, all years).

Questions: 2013 item 134070096_3 (secondary) [question p. 4]; 2017 Q28 [map p. 51].

### 10. 7.SP.7b: NY-6.SP.8b (Grade 6)

**Why it needed a decision:** Standard removed from Grade 7 (crosswalk: 'STANDARD REMOVED'); the Grade 6 crosswalk lists a new NY-6.SP.8b with the same wording.

| Common Core (NYS P-12 CCLS) | Next Generation |
|---|---|
| **7.SP.7b** Develop a probability model (which may not be uniform) by observing frequencies in data generated from a chance process. For example, fin the approximate probability that a spinning penny will land heads up or that a tossed paper cup will land open-end down. Do the outcomes for the spinning penny appear to be equally likely based on the observed frequencies? (Grade 7 crosswalk, page 12) | Chosen: **NY-6.SP.8b** Develop a probability model (which may not be uniform) by observing frequencies in data generated from a chance process. e.g., Find the approximate probability that a spinning penny will land heads up or that a tossed paper cup will land open-end down. Do the outcomes for the spinning penny appear to be equally likely based on the observed frequencies? |

**Released questions: 5** (5 primary, 0 secondary). **Operational map rows: 7** (full-test counts, all years).

Questions: 2015 item 134070300_2 [question p. 8]; 2018 Q6 [map p. 37]; 2018 Q33 [map p. 38]; 2021 Q17 [map p. 24]; 2022 Q4 [map p. 33].

### 11. 6.SP.4: former standard

**Why it needed a decision:** Next Generation drops box plots from the displays (box plots are now NY-7.SP.1).

| Common Core (NYS P-12 CCLS) | Next Generation |
|---|---|
| **6.SP.4** Display numerical data in plots on a number line, including dot plots, histograms, and box plots. (Grade 6 crosswalk, page 14) | No Next Generation standard with this number. |

**Released questions: 2** (2 primary, 0 secondary). **Operational map rows: 3** (full-test counts, all years).

Questions: 2015 item 144060112_2 [question p. 6]; 2018 Q31 [map p. 38].

### 12. 6.SP.5c: NY-6.SP.5c (same number)

**Why it needed a decision:** Next Generation replaces interquartile range and mean absolute deviation with the range, and adds median/mean/mode in a note.

| Common Core (NYS P-12 CCLS) | Next Generation |
|---|---|
| **6.SP.5c** Giving quantitative measures of center (median and/or mean) and variability (interquartile range and/or mean absolute deviation), as well as describing any overall pattern and any striking deviations from the overall pattern with reference to the context in which the data were gathered. (Grade 6 crosswalk, page 15) | **NY-6.SP.5c** Calculate range and measures of center, as well as describe any overall pattern and any striking deviations from the overall pattern with reference to the context in which the data were gathered. Note: Measures of center are mean, median, and mode. The measure of variation is the range. The role of outliers should be discussed, but no formula is required. |

**Released questions: 1** (1 primary, 0 secondary). **Operational map rows: 2** (full-test counts, all years).

Questions: 2019 Q36 [map p. 36].

## Direct matches and what changed in the wording

For checking. Each line is one Common Core standard and the Next Generation standard it maps to.

| Common Core | Next Generation | What changed |
|---|---|---|
| 7.EE.1 | NY-7.EE.1 | Same content: 'Apply properties ... to add, subtract, factor, and expand' reordered as 'Add, subtract, factor, and expand ... by applying the properties'. |
| 7.EE.2 | NY-7.EE.2 | Same idea reworded ('can shed light on the problem' -> 'can reveal and explain'); same 1.05a example. |
| 7.EE.3 | NY-7.EE.3 | Same statement ('real-life' -> 'real-world'); same examples. |
| 7.EE.4 | NY-7.EE.4 | Parent standard; same statement, with a note that variables on both sides are not expected. Printed as the secondary standard of 2017 Q16 (step 3 brief). |
| 7.EE.4a | NY-7.EE.4a | Same statement ('specific rational numbers' -> 'rational numbers'); a note on combining like terms was added. |
| 7.G.1 | NY-7.G.1 | Same statement. |
| 7.NS.1a | NY-7.NS.1a | Same statement; the hydrogen-atom example was dropped. |
| 7.NS.1b | NY-7.NS.1b | Same statement with 'Understand addition of rational numbers;' added in front. |
| 7.NS.1c | NY-7.NS.1c | Same statement. |
| 7.NS.1d | NY-7.NS.1d | Same statement. |
| 7.NS.2a | NY-7.NS.2a | Same statement. |
| 7.NS.2b | NY-7.NS.2b | Same statement. |
| 7.NS.2c | NY-7.NS.2c | Same statement. |
| 7.NS.2d | NY-7.NS.2d | 'Convert a rational number to a decimal' reworded to 'Convert a fraction to a decimal'; same long-division skill. |
| 7.NS.3 | NY-7.NS.3 | Same statement; the note now limits complex fractions to (a/b)/(c/d) with integers. |
| 7.RP.1 | NY-7.RP.1 | Same statement; the walking example became an e.g. and the units clause became a note. |
| 7.RP.2 | NY-7.RP.2 | Same statement. |
| 7.RP.2a | NY-7.RP.2a | Same statement; the strategies example became a note. |
| 7.RP.2b | NY-7.RP.2b | Same statement. |
| 7.RP.2c | NY-7.RP.2c | 'Represent proportional relationships by equations' reworded to 'using an equation'; same example. |
| 7.RP.2d | NY-7.RP.2d | Same statement. |
| 7.RP.3 | NY-7.RP.3 | Same statement; the list of percent problems became a note. |
| 7.SP.8a | NY-7.SP.8a | Same statement. |
| 7.SP.8b | NY-7.SP.8b | Same statement; 'tables' became 'sample space tables' and the example became an e.g. |
| 6.SP.2 | NY-6.SP.2 | Same statement with 'quantitative' added before 'data'; notes on choosing and describing displays were added. |
| 6.SP.3 | NY-6.SP.3 | Same statement ('numerical' -> 'quantitative'); a note names the measures of center and the range. |

## Excluded codes

| Printed code | Map rows | Reason |
|---|---|---|
| `CCSS.Math.Content.3.G.A.2` | 1 (2023 technical report) | printed in a map that does not match its test |
| `CCSS.Math.Content.3.MD.A.2` | 1 (2023 technical report) | printed in a map that does not match its test |
| `CCSS.Math.Content.3.MD.C.7d` | 1 (2023 technical report) | printed in a map that does not match its test |
| `CCSS.Math.Content.3.NF.A.2b` | 1 (2023 technical report) | printed in a map that does not match its test |
| `CCSS.Math.Content.3.OA.A.1` | 1 (2023 technical report) | printed in a map that does not match its test |
| `CCSS.Math.Content.3.OA.D.8` | 1 (2023 technical report) | printed in a map that does not match its test |

## Grade 7 standards with zero questions

Counted after the crosswalk, as primary standard unless the column says secondary. Questions on a former standard are not counted under any Next Generation standard.

| Standard | Summary | Released (primary) | Released (secondary) | Operational rows | Note |
|---|---|---|---|---|---|
| NY-7.NS.1 | Add and subtract rational numbers and show it on a number line. | 0 | 0 | 0 | parent standard; questions are coded to its parts a, b, c, d |
| NY-7.NS.2 | Multiply and divide rational numbers. | 0 | 0 | 0 | parent standard; questions are coded to its parts a, b, c, d |
| NY-7.EE.4 | Write and solve simple equations and inequalities for word problems. | 0 | 1 | 0 | parent standard; questions are coded to its parts a, b |
| NY-7.G.2 | Draw triangles from given angles or sides and decide if the triangle is unique. | 0 | 0 | 0 |  |
| NY-7.G.3 | Describe the cross-sections from slicing prisms and pyramids parallel or perpendicular to the base. | 0 | 0 | 0 |  |
| NY-7.G.5 | Use angle relationships to write and solve equations for an unknown angle. | 0 | 0 | 0 |  |
| NY-7.G.6 | Solve area, surface area, and volume problems for figures made of triangles, trapezoids, and prisms. | 0 | 0 | 0 |  |
| NY-7.SP.8 | Find probabilities of compound events using lists, tables, tree diagrams, and simulation. | 0 | 0 | 0 | parent standard; questions are coded to its parts a, b, c |
| NY-7.SP.8c | Design and use a simulation to estimate compound event frequencies. | 0 | 0 | 0 |  |

## The 2021 repeat comparisons

The 8 possible repeats from `reports/02-extraction.md` were compared by rendering both PDF pages as images. **7 are identical** (same wording, numbers, figure and answer choices) and now have `repeat_of` with a note that the link was made by visual comparison; **1 is a different question** and stays unlinked. With the 12 links made from the text layer in step 2, 19 of the 26 2021 questions repeat a 2019 question.

| 2021 question (page) | Compared with (page) | Result |
|---|---|---|
| 2021-q1 (9) | 2019-q1 (8) | identical, linked |
| 2021-q2 (9) | 2019-q2 (8) | identical, linked |
| 2021-q3 (9) | 2019-q3 (8) | identical, linked |
| 2021-q7 (11) | 2019-q9 (10) | identical, linked |
| 2021-q8 (12) | 2019-q10 (10) | identical, linked |
| 2021-q16 (16) | 2019-q20 (13) | identical, linked |
| 2021-q21 (19) | 2019-q28 (14) | identical, linked |
| 2021-q14 | 2019-q3 | different question: a sofa discount and sales-tax question; 2019 Q3 is a lunch tip question (2021 page 15, 2019 page 8); not linked |

No pair was doubtful. The earlier candidates with the same key and standard from 2013, 2014 and 2017 were also looked at and are different questions.
