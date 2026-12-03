# NYS Math Question Bank

## Index
Read only what the task needs.
- Data pipeline and project decisions: the sections below in this file.
- Design system (any UI work): the "Design system" section at the end, then
  these files in /design-system/docs:
  - foundations.md: token tiers, naming grammar, accent/notice/danger
  - components.md: where the component manifest is, composition rules
  - patterns.md: screen patterns built from components (check first)
  - layout.md: which layout component to use, gap scale
  - decisions.md: why Base UI, who owns and decides, versioning, deprecation
  - gaps.md: what is missing, values not yet reviewed, check exceptions
  - benchmark.md: the design-system criteria and the file or command that proves each

## What this is
A tool for secondary education math teachers. They pick a New York State
math learning standard and see every released state test question that has
been asked on that standard over the years. The pilot covers Grade 7 only.

Version 1 (this build): a list of matching questions with their metadata and a
link to that year's test PDF. No question text or images yet.
Version 2 (later, not in scope now): show each question as an image, let
teachers select questions, and export a worksheet PDF for their class.

## Sources
- Released questions, NYS Grades 3-8 Mathematics Tests (index page):
  https://www.nysedregents.org/ei/ei-math.html
- NYS Next Generation Mathematics Learning Standards (P-12):
  https://www.nysed.gov/sites/default/files/programs/curriculum-instruction/nys-next-generation-mathematics-p-12-standards.pdf

These are the Grades 3-8 state tests, not the high-school Regents exams, even
though the domain is nysedregents.org.

## Decisions already made
1. Years: every available year from 2013 through 2026. No 2020 file is listed.
2. Older years: questions mapped to Common Core codes appear under the
   equivalent Next Generation standard, and the original code is always kept
   and shown. Where there is no clean one-to-one equivalent, do not guess:
   put the item on a review list for the teacher. (The list of twelve was
   decided on 2026-11-30; see decision 18.)
3. Secondary standards: a question appears under its primary standard and
   under each secondary standard. Secondary matches are visibly marked.
4. Hosting: static Next.js site on Vercel. The dataset is JSON committed to
   the repo. No database, no login, no server-side code.
5. Version 1 links to the PDFs on the NYSED site; it does not rehost them.
6. 2013-2015: use the standard printed on each released question ("Measured
   CCLS" / "Primary CCLS"). The separate item maps are reference only. For these
   records question_number is null; store item_id and released_pdf_page, and
   the app shows the item ID where the question number would be.
7. 2021 repeats: keep both records. Set repeat_of (the id of the earlier
   record) only when key, standard and question text all match; never infer a
   repeat from the map alone. The app shows a 2021 repeat under both years
   (it does not collapse the pair into one row); keep repeat_of in the data
   and show a note on both rows that the question also appeared in the other
   year. (Changed 2026-12-02; this replaces the earlier "show once" rule.)
8. 2015 percent correct: store p_value as a decimal (84% -> 0.84) and keep the
   printed string in p_value_printed.
9. Two codes on one line (2013 "7.SP.6; 7.SP.7a"): the first is primary, the
   second is secondary. Keep the line as printed in notes.
10. 2017 Q16 secondary CCSS.Math.Content.7.EE.B.4 is not a review item: it is
    the parent standard and maps to NY-7.EE.4 in step 3.
11. Blank Subscore for Geometry and Statistics and Probability is null, with a
    note that the subscore is not reported for that domain.
12. Educator guides are dropped for version 1. They stay in the manifest; the
    six 2021-2026 guides on www.nysed.gov remain marked as not downloaded.
13. Schema for step 2: question_number is nullable; records add item_id,
    released_pdf_page, repeat_of, p_value_printed and p_value_calculated.
    Every record also carries course ("grade-7"), exam_type ("grades-3-8")
    and administration ("spring", or the month when the PDF gives one).
    The course is part of the id so ids stay unique across courses, e.g.
    grade-7-2024-q42 and grade-7-2013-item-124070017_3.
14. Validation: ids for 2013-2015 are built from the item ID. The check that
    question numbers equal the audit's list applies to 2016-2026 only. For
    2013-2015, check the record count against the audit's released-question
    counts (2013: 15, 2014: 37, 2015: 34). The audit counted 36 for 2014;
    the 37th question (item 134070503, released PDF pages 88-89) prints its
    standard as "Measured 7.NS.2d" without "CCLS:", so the audit missed it.
15. 2015 constructed-response p_value is calculated as Statewide Average
    Points Earned divided by points possible (NYSED's own definition in the
    later maps), with p_value_calculated true. p_value_calculated is false on
    every other record. average_points_earned stays as printed.
16. Scope: Grade 7 is the MVP. The app will later cover Grades 6-8 and the
    Regents courses (Algebra I, Geometry, Algebra II). Build nothing for the
    other courses until asked; only keep the schema ready (decision 13).
17. Full-test counts (step 2b): the operational item maps come from the yearly
    Grades 3-8 technical reports (2016-2025, data/raw/technical-reports/, downloaded
    by hand because www.nysed.gov is unreachable from the pipeline) and the 2013-2015
    item maps. There is no 2026 report yet. The 2021 and 2023 maps do not match
    their tests: they are extracted as printed with map_matches_test false, and
    the counts report shows released counts only for those years.
18. Teacher decisions on the twelve review standards (decided by a teacher as
    reviewer on 2026-11-30, sent 2026-12-02; recorded in pipeline/09_crosswalk.py):
    - Same-numbered Next Generation standard (match_type "teacher_decision"):
      7.EE.4b -> NY-7.EE.4b, 7.G.4 -> NY-7.G.4, 7.SP.3 -> NY-7.SP.3,
      7.SP.4 -> NY-7.SP.4, 6.SP.5c -> NY-6.SP.5c.
    - Grade 6 standard (match_type "teacher_decision"): 7.SP.5 -> NY-6.SP.6,
      7.SP.6 -> NY-6.SP.7, 7.SP.7a -> NY-6.SP.8a, 7.SP.7b -> NY-6.SP.8b.
    - Former standards, tested before 2023 and no longer in Grade 7
      (match_type "former", ngls_code null): 7.SP.1, 7.SP.2, 6.SP.4. Records
      whose primary code is one of these have former_standard true.
    Every teacher_decision entry carries decision_date 2026-11-30. No crosswalk
    entry may be "review"; validate_crosswalk.py fails if one is. The counts
    report has three groups: Grade 7 standards, Grade 6 standards tested on
    Grade 7 tests, and former standards.
19. Worksheets (version 2): every exported worksheet includes space to work
    under each question, and shows each question's year and question number
    (the item ID for 2013-2015, per decision 6).

## What an early look at the PDFs showed (verify, do not assume)
Corrected after the step 1 audit (reports/01-audit.md, 2026-11-29).
- From 2016 on, the map to the standards is a table at the end of the
  released-questions PDF. For 2013, 2014 and 2015 the item map is a separate
  PDF that covers the whole test (58 rows), not only the released questions.
  The 2013 and 2014 released files are named "sample annotated items"; the
  2015 file is 2015-released-items-math-g7.pdf. The 2013-2015 released PDFs
  print no question numbers, only item IDs (e.g. 124070017_3).
- Standard codes changed format in 2023. 2013-2022 use Common Core, for
  example CCSS.Math.Content.7.EE.B.4a. 2023-2026 use Next Generation, for
  example NGLS.Math.Content.NY-7.EE.4a. No year mixes the two.
- Columns differ by year. Secondary Standard(s) exists in 2015, 2016, 2017,
  2021 and 2023-2026 (mostly blank). Subscore exists in 2021, 2023, 2025 and
  2026. 2018, 2019 and 2022 have Cluster and neither Subscore nor Secondary.
  2024 labels the column Domain, has Secondary Standard(s) and no Subscore.
  2013-2015 item maps have no Key, Cluster or P-value.
- P-value is a decimal (0.89), not a percentage. Multiple-choice items have
  one P-value. Constructed-response items have Average Points Earned and a
  P-value equal to average points divided by total points.
- P-values are complete in every year that has the column, including 2026.
  2021 has no P-value columns at all. Missing stays null.
- Only about 75% of each test is released, so question numbers skip.
- Some Grade 7 test items are mapped to a Grade 6 standard. Keep them.
- 2021 was a shortened administration (Session 1 only, all 26 questions
  released) and reused previously administered questions, including some
  2019 released questions.
- The 2017 file name breaks the pattern (ends in g7crp3.pdf).
- Translated editions exist in language subfolders. Use English only.

## Working rules
- Never invent or infer a value that is not in a source PDF. Null plus a
  logged note beats a guess.
- When a PDF does not match what this brief says, stop and report it before
  writing a workaround.
- Every record keeps the URL of the PDF it came from and the page number of
  the map row, so anything can be checked by hand.
- Be polite to the NYSED server: download each file once, cache it locally,
  and pause between requests.
- Keep raw PDFs out of git (data/raw/ is gitignored). Commit the manifest,
  the extracted data and the reports.
- Python for the data pipeline, TypeScript for the site.
- Describe the audience generically as "secondary education math teachers"
  in code, docs, data, commits and PR descriptions. Use the singular ("a
  teacher", "the teacher") only for a specific review task, such as the review
  list in decision 2. A teacher may appear by name as a reviewer or
  contributor, but is never described as a client or as the person this was
  built for.

## Repo layout
/pipeline        Python scripts (download, audit, extract, validate)
/data/raw        downloaded PDFs, gitignored
/data/manifest.json   one entry per source file
/data/items.json      one record per released question
/data/standards.json  Grade 7 standards reference
/data/crosswalk.json  Common Core to Next Generation mapping
/data/operational_items.json  one record per operational item-map row (full test)
/reports         audit and validation reports (Markdown)
/design-system   npm workspace @qb/design-system: tokens, components, Storybook, checks
/web             Next.js app (consumes /design-system)

## Design system
Package @qb/design-system in /design-system (npm workspace, consumed by
/web). Token prefix qb. Source of truth: /design-system/tokens (DTCG).
Generated, never edited: /design-system/generated/tokens.json, tokens.css,
tokens.ts and component-manifest.json.

Agent rules for any UI work:
1. Before generating UI, read design-system/generated/component-manifest.json
   and design-system/generated/tokens.json. If either cannot be read, stop
   and say so; do not generate UI from memory.
2. Look in this order: docs/patterns.md, then the manifest's components,
   then semantic tokens. Use the first thing that fits.
3. Never invent a component, variant, prop value or token. Never use a
   primitive token, raw hex, raw px, className or style to get a look.
4. If something is missing, build the closest thing from what exists and
   list everything you had to invent or approximate in your reply and in
   docs/gaps.md. New components, variants and tokens need the repo owner's
   approval (docs/decisions.md).
5. Run `npm run check -w design-system` before you finish; it must pass.
