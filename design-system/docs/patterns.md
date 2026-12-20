# Patterns

Check here first, then components, then tokens. Each pattern is built only
from existing components.

## Page header

Once per page, above `Page`:

```
<header>
  Page as="div" gap="md"
    Cluster justify="space-between"
      Link href="/" (the site name)
      <nav aria-label="Site">  Cluster as="ul" gap="lg"  an li holding a Link per section
  Divider
</header>
```

The site name links home. The nav lists the top-level pages only. The
Divider sits under the header band, full width.

## Page footer

Once per page, below `Page`:

```
<footer>
  Divider
  Page as="div" gap="md"
    Stack gap="sm"
      sources (Link external per source)
      last updated date
      the "not affiliated with NYSED" line
</footer>
```

## Year range

Two Selects ("From year", "To year") in a Cluster with `gap="md"` and
`align="end"`, inside the filter bar. Options are the years that have data,
oldest first.

## Explained values

A value that needs a one-sentence explanation (how a p-value was
calculated) gets a `Tag` with `hint` beside it. Say the same thing in text
under the table, because tooltips need JavaScript and do not open on touch.

## Standard markers (project decisions 2, 3 and 18 in docs/data-decisions.md)

Always render a standard code with StandardCode:

- secondary match: `relation="secondary"` (adds the "Secondary" notice tag)
- Common Core source code differs: `originalCode="7.EE.4a"`; it is always shown
- former standard: `former` (adds the "Former standard" notice tag)
- 2013-2015 items: pass the item ID as `code` (decision 6)

## Search

A `<form method="get">` holding a SearchField (`name="q"`) and a
`Button type="submit"`, in a Cluster with `align="end"`. Works without
JavaScript.

## Filter bar

A Stack (`gap="md"`) of labelled groups; each group is a heading plus a
Cluster (`gap="sm"`) of FilterChips with `count`. A single view preference
(such as "Show secondary matches") is a Switch, not a chip.

## Results

A DataTable whose caption names the standard. Numbers (year, question
number, p-value) are `numeric` columns. The standard column renders
StandardCode. The PDF column renders `<Link external>` to the NYSED file
(decision 5: link, do not rehost).

## Paged results

Show every row up to 50. Beyond 50, split the rows into pages of 25
(approved by the repo owner 2026-12-20).

```
Stack gap="md"
  DataTable (the rows of this page only; the caption still names the standard)
  Stack gap="sm"
    <p> "Showing 26–46 of 46"
    Pagination page pageCount getHref
```

- The page number is the URL parameter `page`, counted from 1:
  `?page=2`. Page 1 has no parameter. Keep every other parameter (filters,
  search) in each page link, and drop `page` whenever a filter, the search
  or the sort changes, so the list starts again at page 1.
- The "Showing" line uses an en dash and the total after filtering.
- A `page` value that is not a whole number, or is out of range, shows the
  nearest valid page (1 or the last).
- On the static site, reading `?page` needs JavaScript; without it page 1
  shows, and the page links still work once JavaScript loads.


```
Page
  Stack gap="xl"
    heading + StandardCode
    Split  side = Filter bar   main = Results
```

## Pick and print (approved by the repo owner 2026-12-20)

Lets a reader pick questions from several pages and print them as one
sheet. Question images exist only in the private build (project decisions
21 and 25 in docs/data-decisions.md).

```
Results, when images are on:
  Stack gap="lg"
    QuestionFigure per question
      caption "2019, question 14 · Multiple choice · 1 point"
      action  Checkbox "Add 2019 question 14 to the study sheet"
  (paged as in "Paged results")

Page header: a Link "Study sheet (N)" after the other sections.

Study sheet page:
  PrintRegion print="hide"   heading, options (Switch per option), Buttons
  sheet title, optional name and date line
  PrintRegion print="keep-together" per question
    QuestionFigure (action: Buttons "Move up", "Move down", "Remove")
  PrintRegion print="new-page"   answer key (optional)
```

- The pick is kept in the browser (localStorage), in the order picked.
- A "Show question images" Switch above the results swaps the table for the
  figures. The table keeps a Checkbox column, so picking works in both.
- The study sheet prints with the browser's print dialog ("Save as PDF"
  gives a PDF). The header, footer, options and buttons are left off paper.
- With nothing picked, the study sheet page shows EmptyState with a Link
  back to the standards.

## Printed page

A page meant for paper wraps each region in PrintRegion: `hide` for
anything that only works on screen (header, footer, controls),
`keep-together` for a block that must not split across pages, `new-page`
for a part that starts its own page. QuestionFigure already drops its frame
and its action on paper.

## Nothing to show

When a whole region (results, a search) is empty, render EmptyState in its
place, with one Button to recover when there is one ("Clear filters"). A
table that only needs one line uses DataTable's `emptyMessage`. Loading and
error states have no pattern yet; see `gaps.md`.
