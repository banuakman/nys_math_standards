# Layout

Six layout components arrange everything. Their `gap` accepts a space token
name only: `xs` 4, `sm` 8, `md` 12, `lg` 16, `xl` 24, `2xl` 32, `3xl` 48.
None of them needs a media query: they wrap or reflow from the page-width
token.

| Need | Use | Not |
| --- | --- | --- |
| The page's centred column, once per page | Page (`as="main"`) | a Stack with max width |
| Things top to bottom | Stack | margins between siblings |
| A row of chips, tags or buttons that may wrap | Cluster | Columns |
| A narrow panel beside the main content | Split | Columns 1/4 + 3/4 |
| A fixed number of equal columns that must not reflow | Columns | Grid |
| A varying number of similar cards that reflow | Grid | Cluster |
| Records compared by field | DataTable | Grid |

Gap guide: `xs` inside one item (a code and its tag), `sm` within a row of
controls, `md` label to field and between fields, `lg` between related
blocks, `xl` between sections, `2xl` between regions, `3xl` around whole
page regions.
