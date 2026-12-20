# Gaps and judgement calls

What the system does not cover yet, and values chosen without a written
source. Each line says who decided. Update this file when a gap closes.

## Contrast

- Control outlines: closed 2026-12-03. The repo owner added primitive
  slate-450 (#7C8BA1) for `color-border-strong`: 3.46:1 on surface and
  3.31:1 on page (`check:contrast` floors to two decimals and prints
  3.30). Both pairs are required. `color-border-default` (#E2E8F0) stays
  for dividers and table lines, described as decorative, so it is not in
  the contrast list (WCAG 1.4.11 does not cover decorative lines).
- Disabled tokens (`*-disabled`) are not in the contrast list, because
  WCAG 1.4.3 and 1.4.11 exempt inactive components. Disabled text is 4.3:1
  on its fill: readable, but not guaranteed. The exemption only holds where
  the markup says the control is inactive: a native `disabled` attribute,
  or `aria-disabled="true"` on an element with a role that can be disabled
  (a button, or an `<a>`). axe checks the markup, not the colours, so a
  plain `<span>` or `<div>` in the disabled tokens fails colour contrast
  (Pagination's first version did, at 4.34:1). Clarified 2026-12-20.
- Text pairs are required at 4.5:1. Control outlines, focus ring, selected
  outline and the accent fill are required at 3:1. All 21 pass.

## Values chosen in the build (not in the brief)

Approved by the repo owner 2026-12-02: 1px border, 2px accent focus ring,
1200px page width, white content on accent, heading line height 1.35,
body 1.5, danger #FEF2F2 / #B91C1C / #FCA5A5.

Approved by the repo owner 2026-12-03: disabled values (background
slate-100 #F1F5F9, content slate-500 #64748B, border slate-200 #E2E8F0),
`color-background-hover` (slate-100), slate-450 #7C8BA1 for control
outlines, region padding tokens (`inset-region-inline` 32px,
`inset-region-block` 48px), and a Heading component with levels 1-3.

Chosen by Claude, not yet reviewed:
- Heading sizes by level: 1 = `title` (28), 2 = `heading` (20),
  3 = `body-large` (16). Level 3 is the same size as body-large text and is
  set apart only by weight.
- Names of the gap steps (`xs` … `3xl`), insets (`control`, `chip`,
  `tag`, `cell`, `surface`, `page`) and font sizes (`caption`, `body`,
  `body-large`, `heading`, `title`).
- Switch track 32 × 16 and thumb 12, from the space scale.
- Tooltip max width and Split side width: a quarter of the page width.
  Grid minimum widths: a quarter, third or half of it.
- `font-variant-numeric` is untyped: DTCG has no type for it.

## Exceptions to the checks

- `src/internal/VisuallyHidden.module.css` uses `1px` twice for the
  standard visually-hidden box, marked `qb-exception`. `validate` reports
  marked lines instead of failing them.

## Added 2026-12-03 for the version 1 site (approved by the repo owner)

- Divider (Base UI Separator, horizontal only, `color-border-default`).
- Select (Base UI Select). Chosen by Claude, not yet reviewed: the open
  indicator is the text character ▾ and the selected mark is ✓ (there are
  no icons); the list opens below the trigger (`alignItemWithTrigger`
  off), offset by `space-gap-xs`; the list items reuse the chip insets;
  there is no z-index token, so the popup relies on Base UI's positioner.
- Tag `hint`: a focusable tag (a Base UI Button that does nothing on press)
  that triggers Tooltip. Its dotted underline and help cursor were chosen
  by Claude, not yet reviewed.
- DataTable `rowTone` (`muted` uses `color-content-muted`, 7.5:1 on surface)
  and `onSortChange`.

## Added 2026-12-20 as the context kit test (approved by the repo owner for the test)

Pagination, built from the kit only (report:
`reports/2026-12-20-context-kit-test.md`). Chosen by Claude, not yet
reviewed:
- Page links are its own `<a>` elements, not Link, because Link takes no
  styling props and cannot look like a control.
- Items reuse the chip insets, `border-strong` and `radius-control`; the
  current page uses the selection tokens (`accent-subtle`, `border-accent`,
  `content-accent`).
- Previous and Next at the ends are an `<a>` with no href and
  `aria-disabled="true"` in the disabled tokens. A plain `<span>` failed
  axe colour contrast (4.34:1), because axe only exempts elements it knows
  are disabled.
- Up to seven pages are all shown; beyond that, the first, last, current
  and one neighbour each side, with "…" for the rest.
- The labels "Previous" and "Next" (no icons) and the link names "Page N".
- It renders nothing for one page. No pattern says where it goes on a
  page, so the site does not use it yet.

## Closed 2026-12-20 from the context kit test (approved by the repo owner)

Report: `reports/2026-12-20-context-kit-test.md`, "Gaps in the kit".

- Doc comment and story format, the shared focus ring, tests beyond
  stories and `QB_CHROMIUM_PATH`: `components.md`.
- New component look: `components.md` "Designing a new component".
  The current location (current page or tab) counts as selection.
- Disabled contrast exemption needs disabled markup: "Contrast" above and
  `foundations.md`.
- Version bumps: `decisions.md` "Who bumps it". 0.3.0 adds Pagination and
  `size-target-min`.
- Pagination now composes the shared focus ring and sets the minimum target
  size; it looks the same.
- Pagination on the site (2026-12-20): Pagination has no `onPageChange`, so
  `/web` catches plain clicks on its links in a wrapper and changes the page
  in place (keeping filters and sort), updating `?page` with the History
  API. An optional `onPageChange` prop would remove that wrapper; it needs
  the repo owner's approval.
- Still open: a link that must look like a control (Link takes no styling
  props), which Pagination solves with its own `<a>` elements.

- Paged results: `patterns.md` "Paged results" (all rows up to 50, then
  25 per page, `?page=N`, Pagination under the table with a "Showing"
  line). Chosen by Claude, not yet reviewed: an invalid or out-of-range
  `page` shows the nearest valid page; on the static site page 1 shows
  until JavaScript reads `?page`; Stack gaps `md` and `sm` in the pattern.
- Target size: `size-target-min` (24px, WCAG 2.5.8). Measured in
  Storybook on 2026-12-20, the DataTable sort button and Switch label
  (21px) and Tag `hint` (23.5px) were under it; they now set
  `min-block-size` to it (approved by the repo owner 2026-12-20). Links in
  text or a table cell (17px tall) stay as they are under WCAG's inline
  exception. Pagination items are about 31px.

## Added 2026-12-20 for the question picker and study sheet (approved by the repo owner)

Checkbox, QuestionFigure and PrintRegion; patterns "Pick and print" and
"Printed page". Chosen by Claude, not yet reviewed:
- Checkbox box size is `1em` of the body text (16px): there is no size
  token for a box, and adding one needs approval. Ticked uses the accent
  fill with the ✓ character in `content-on-accent` (no icons), like the
  Select mark. Its corner is `radius-control`.
- QuestionFigure is framed like EmptyState (`border-default`,
  `radius-surface`, `inset-surface`). Its caption is body text in the
  strong weight; the footnote is caption size in `content-muted`. On paper
  the frame and the action are dropped. The site shows each image at
  96/200 of its pixel width, so a 200 dpi crop prints at its original size.
  Its `loading` prop (lazy by default) is eager on the study sheet, so
  every image has loaded before the print window opens.
- PrintRegion only sets `@media print` rules (display none, break-inside
  avoid, break-before page); browser default page margins are kept, since
  there is no token for them.
- Question images have no real alt text yet (alt_text is null in the
  content repository): the site uses "Grade 7, 2019, question 14" until
  alt text is captured (project decision 22).
- No text field: the study sheet title is fixed ("Study sheet" plus the
  standards it covers) because SearchField is for searching. A TextField
  would let the reader name the sheet.
- No dialog: removing a question from the sheet happens at once, with no
  confirmation; it can be added again from its standard page.

## Missing pieces

- No Text component: body paragraphs use plain elements. Heading covers
  levels 1-3 only; there is no level 4.
- EmptyState was added as the benchmark 4.6 test and now composes Heading
  and the region padding tokens. It is in review on PR 6. No loading or
  error state for a region.
- No dialog. No text field (see the study sheet title above).
- No icons.
- Link is a plain `<a>`; it does not integrate with Next.js client
  routing yet.
- DataTable sorting needs JavaScript; without it the server's initial sort
  stands.
- Light theme only; the theme mechanism is tested with a fixture theme.

## Tool versions

- Storybook stays on 10.6.10: 11.0.0 shipped 2026-12-01. Revisit after a
  few 11.x patches.
- TypeScript stays on 5.9.3: the manifest generator
  (react-docgen-typescript) is not confirmed on TypeScript 7.
- `npm audit` reports moderate advisories in Style Dictionary's
  development-only dependencies (glob/minimatch). Nothing ships to the
  browser from them.
