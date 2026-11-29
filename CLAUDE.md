# NYS Math Question Bank

## What this is
A tool for a secondary education math teacher. The teacher picks a New York
State math learning standard and sees every released state test question that
has been asked on that standard over the years. The pilot covers Grade 7 only.

Version 1 (this build): a list of matching questions with their metadata and a
link to that year's test PDF. No question text or images yet.
Version 2 (later, not in scope now): show each question as an image, let the
teacher select questions, and export a worksheet PDF for the class.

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
   put the item on a review list for the teacher.
3. Secondary standards: a question appears under its primary standard and
   under each secondary standard. Secondary matches are visibly marked.
4. Hosting: static Next.js site on Vercel. The dataset is JSON committed to
   the repo. No database, no login, no server-side code.
5. Version 1 links to the PDFs on the NYSED site; it does not rehost them.

## What an early look at the PDFs showed (verify, do not assume)
- From roughly 2016 on, the map to the standards is a table at the end of the
  released-questions PDF. For 2013, 2014 and 2015 the item map is a separate
  PDF, and the released-questions files are named "sample annotated items".
- Standard codes changed format. 2019 uses Common Core, for example
  CCSS.Math.Content.7.EE.B.4a. 2024 uses Next Generation, for example
  NGLS.Math.Content.NY-7.EE.4a. The exact switch year is not confirmed.
- Columns differ by year. 2019 has Cluster and no Subscore or Secondary
  Standard. 2024 labels the column Domain and lists secondary standards.
  2026 has Cluster, Subscore and Secondary Standard(s).
- P-value is a decimal (0.89), not a percentage. Multiple-choice items have
  one P-value. Constructed-response items have Average Points Earned and a
  P-value equal to average points divided by total points.
- P-values may be missing for the newest year. Missing stays null.
- Only about 75% of each test is released, so question numbers skip.
- Some Grade 7 test items are mapped to a Grade 6 standard. Keep them.
- 2021 was a shortened administration (Session 1 only).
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

## Repo layout
/pipeline        Python scripts (download, audit, extract, validate)
/data/raw        downloaded PDFs, gitignored
/data/manifest.json   one entry per source file
/data/items.json      one record per released question
/data/standards.json  Grade 7 standards reference
/data/crosswalk.json  Common Core to Next Generation mapping
/reports         audit and validation reports (Markdown)
/web             Next.js app
