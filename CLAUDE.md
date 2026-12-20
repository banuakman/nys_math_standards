# NYS Math Question Bank

## Index
Read only what the task needs.
- Project decisions 1-25 (data, scope, display rules, question content): docs/data-decisions.md
- Data pipeline sources, PDF findings and working rules: the sections below in this file.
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
The numbered project decisions (1-25) are in docs/data-decisions.md. Read
them before any data or app work; code and reports cite them by number.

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
/docs           project decisions (data-decisions.md)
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
