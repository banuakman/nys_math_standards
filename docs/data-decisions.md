# Data decisions

Moved word for word from CLAUDE.md on 2026-12-03. Numbers are stable: code
comments and reports cite them as "decision N".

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
20. Former standards' summaries (2026-12-03, a one-time exception to "the app
    step does not edit /data"): the one-sentence summaries of 7.SP.1, 7.SP.2
    and 6.SP.4 moved from pipeline/07_operational_report.py into
    pipeline/08_standards.py, which writes them to `former_standards` in
    data/standards.json. The app shows that summary on the home page and the
    full Common Core text (ccss_text in data/crosswalk.json) on /former.
    validate_crosswalk.py checks the list matches the crosswalk's former codes.
21. Question content store (decided 2026-12-20, plan "2026-12-20 Question
    database plan"): each released question is scrubbed once into a private
    GitHub repository, banuakman/nys_math_questions_content, never into this
    public repository. Nothing from it is shown publicly until the NYSED
    terms check is done. pipeline/12_crop_questions.py refuses an output
    folder inside this repository.
22. Content tiers: a cropped PNG of each question (200 dpi) is the master
    copy, because no year's PDF text layer is complete (2016 is scanned;
    numbers, fractions and graphs are drawn as shapes in most later years).
    Question text (LaTeX plus alt text) and constructed-response rubric text
    come later, after the terms check. Scored student responses from the
    scoring materials are never stored.
23. Crop records: questions.json in the content repository has one record
    per question, keyed by the id in data/items.json, with the source PDF URL
    and sha256 and the page and box (PDF points) the crop was cut from, so any
    crop can be remade and checked by hand. Text, alt text and rubric stay
    null until captured; crop_checked and text_checked record human checks.
24. Matching crops to records: 2016-2026 crops are found by the gray number
    box and matched to records in question-number order; a year whose box
    count differs from its record count fails and is not matched. Where the
    PDF has a text layer, the number printed in the box must equal the
    record's (number_check "text"); otherwise the match rests on order and a
    check by eye (number_check "order"). 2013-2015 crops are the frame that
    holds the record's printed item ID (number_check "item_id", decision 6).
    Every run's contact sheets are checked by eye before the crops are used.
25. Private build with question images (decided 2026-12-20, plan "2026-12-20
    Question picker and study sheet plan"): the site in /web builds two
    ways. The public build (Vercel, deploys on merge) never contains a
    question image; a build check fails if one is in its output. The
    private build is made only when QB_QUESTION_CONTENT points at a
    checkout of the private content repository (decision 21); it copies
    the images in, adds the question images, picking and the study sheet,
    and is always noindex. It runs on Cloudflare Pages behind Cloudflare
    Access: only email addresses the repo owner lists can open it, with a
    one-time code sent by email. Cenk reviews it first and names
    colleagues to invite. Open sign-up waits for the NYSED terms check;
    if the terms allow it, the images move to the public build and this
    decision is replaced.
