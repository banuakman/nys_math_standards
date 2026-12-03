# Gaps and judgement calls

What the system does not cover yet, and values chosen without a written
source. Each line says who decided. Update this file when a gap closes.

## Contrast

- `color-border-strong` (#CBD5E1) is 1.48:1 on surface and 1.41:1 on page.
  WCAG 1.4.11 asks 3:1 for the outline that identifies an input, chip or
  switch. It is listed as an advisory pair in `checks/contrast-pairs.json`,
  so it is reported but does not fail the build. Open: the repo owner
  decides whether to darken it (e.g. to slate-500) or keep it.
- Disabled tokens (`*-disabled`) are not in the contrast list: WCAG 1.4.3
  and 1.4.11 exempt inactive components. Disabled text is 4.3:1 on its
  fill, readable but not guaranteed.
- Text pairs are required at 4.5:1; focus ring, selected outline and the
  accent fill are required at 3:1. All pass.

## Values chosen in the build (not in the brief)

Approved by the repo owner 2026-12-02: 1px border, 2px accent focus ring,
1200px page width, white content on accent, heading line height 1.35,
body 1.5, danger #FEF2F2 / #B91C1C / #FCA5A5.

Chosen by Claude, not yet reviewed:
- Disabled values: background slate-100 #F1F5F9, content slate-500
  #64748B, border slate-200 #E2E8F0.
- `color-background-hover` (slate-100) for hovered neutral controls.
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

## Missing pieces

- No Heading or Text component: headings use plain elements styled by the
  app. EmptyState had to improvise one (`headingLevel`, see `benchmark.md`).
- EmptyState was added as the benchmark 4.6 test and is not yet reviewed.
  No loading or error state for a region.
- No inset token larger than 24px, so roomy blocks (empty states, page
  headers) cannot get more padding without a new token.
- No checkbox, select, dialog or pagination.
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
