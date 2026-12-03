# Patterns

Check here first, then components, then tokens. Each pattern is built only
from existing components.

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

## Standard page skeleton

```
Page
  Stack gap="xl"
    heading + StandardCode
    Split  side = Filter bar   main = Results
```

## Nothing to show

When a whole region (results, a search) is empty, render EmptyState in its
place, with one Button to recover when there is one ("Clear filters"). A
table that only needs one line uses DataTable's `emptyMessage`. Loading and
error states have no pattern yet; see `gaps.md`.
