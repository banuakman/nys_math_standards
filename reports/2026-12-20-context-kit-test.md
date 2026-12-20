# Context kit test: Pagination

Date: 2026-12-20. Branch: `claude/project-thread-xiq6gz`.

The test: a session new to the design system builds a Pagination component
using only the repo's context kit, then reports what it read, where it had
to guess and what was missing. The kit itself was not changed, apart from
the `gaps.md` entry that its own rule 4 requires.

## Result

Pagination was built and `npm run check -w design-system` passes (tokens,
manifest, validate, contrast, lint, types, 24 test files, 113 tests with
axe on every story). It took two check runs. The first run failed on
colour contrast for the disabled Previous and Next (see guess 7) and on
one of my own unit tests.

The kit was enough to build a component that passes every check without
opening another component's source. It was not enough to make the design
decisions: about a dozen of them were mine, listed below. Most come from
one cause: the kit describes the components it has, but says little about
how to decide the look and behaviour of a new one.

## Caveat: not a zero-memory start

The thread began with project memory loaded: the roadmap, working
preferences and repo setup notes, plus the memory index. None of it
describes the design system's rules, tokens or components, so I judge
that it did not change the component. It did tell me the test's purpose
and that the repo owner wants a plan first, which the kit also says.

## What I read, in order

1. `CLAUDE.md`: the index and the "Design system" agent rules.
2. `design-system/docs/patterns.md`: checked first, as rule 2 says. No
   pagination pattern.
3. `design-system/docs/components.md`: import rules, no styling props,
   Base UI owns behaviour, and "Adding a component" (files, doc comment,
   approval).
4. `design-system/docs/foundations.md`, `layout.md`, `decisions.md`,
   `gaps.md`, `benchmark.md` (including the earlier EmptyState 4.6 test).
5. `design-system/generated/component-manifest.json`: every component's
   props and notes.
6. `design-system/generated/tokens.json`: every semantic token's
   description; `generated/tokens.css` for the names.
7. `design-system/package.json` for the scripts.

Outside the docs I opened only `src/index.ts` (to add the export, as
components.md says), the first lines of `test/ssr.test.tsx` and
`vitest.config.ts` (to see where tests go and how Chromium is found), and
the root `README.md` section on Chromium. I did not open any component's
source.

## Where I had to guess

1. **Doc comment syntax.** components.md says "Use when / Don't use when /
   Options, then Notes" but shows no example. I guessed
   `Name: summary.` then `Use when:`, `Don't use when:`, `Options:`,
   `Notes:` paragraphs. The manifest parsed it on the first try, so the
   obvious reading works, but nothing confirms it before running.
2. **Story conventions.** No doc gives the story title scheme or import.
   I used `title: 'Components/Pagination'` and `@storybook/react-vite`
   (from package.json). Checks pass either way, so a wrong title would go
   unnoticed.
3. **Link or my own anchors.** Pagination is navigation, so Link fits by
   its "Use when". But Link takes no styling props and the pages need to
   look like controls. The composition rules don't cover "needs link
   semantics with a control look", so I styled my own `<a>` elements.
4. **Focus ring.** foundations.md gives the values (2px accent ring) and
   the tokens, but no doc says how a component applies it. I wrote an
   `outline` with `border-width-focus` as width and offset. I saw from the
   file list that `src/internal/focus.module.css` exists, but no doc
   mentions it, so I did not use it.
5. **Insets.** No inset token is for pagination items. I used the chip
   insets (described for filter chips and tooltips) because the items are
   compact controls in a row. Neither the "Use for" nor the "Don't use
   for" sentence decides it.
6. **Current page colour.** I treated the current page as selection
   (`accent-subtle`, `border-accent`, `content-accent`). foundations.md
   lists selection under accent, but "current location" is not named.
7. **Disabled Previous and Next.** gaps.md says disabled tokens are left
   out of the contrast list because WCAG exempts inactive components. A
   plain `<span>` in those tokens failed axe at 4.34:1, because axe only
   exempts elements it recognises as disabled. I switched to an `<a>`
   with no href and `aria-disabled="true"`, which passes. The kit does not
   say the exemption needs a disabled attribute that axe can see.
8. **Truncation rule.** Up to seven pages all shown, then first, last,
   current and one neighbour each side, with "…". No source; my choice.
9. **Wording.** "Previous", "Next", "Page N" link names and the default
   landmark name "Pagination". There is no copy guidance and no icons.
10. **One page.** It renders nothing. My choice.
11. **Tests.** Nothing says a new component needs unit or server-render
    tests (`validate` does not require them). I added
    `test/pagination.test.tsx` because the Search pattern stresses working
    without JavaScript.
12. **Version.** decisions.md says a new component is a minor version, but
    not who bumps `package.json` or when. I did not bump it (still 0.2.0).

## Gaps in the kit

- **No pattern for paged results.** patterns.md "Results" shows one
  DataTable with every row. Nothing says when to page instead, the page
  size, the URL parameter name, or where Pagination sits relative to the
  table. That is why the site does not use it yet.
- **No guidance for a new component's look.** The kit is strong on
  "use what exists" and on "never invent", but a new component must
  invent; the only help is the token descriptions. A short "designing a
  new component" checklist (insets, states, focus, disabled, target size)
  would have removed guesses 4 to 7.
- **Disabled contrast exemption is not tied to markup.** See guess 7.
- **No doc comment or story example.** See guesses 1 and 2; one short
  example in components.md would settle both.
- **Focus helper undocumented.** `src/internal/focus.module.css` exists
  but no doc says when to use it.
- **No touch target size token.** The items come out about 31px tall
  from the chip insets, line height and border, above WCAG 2.5.8's 24px, but
  nothing in the kit states a minimum.
- **Chromium for the checks.** The root README says run
  `npx playwright install chromium`; the `QB_CHROMIUM_PATH` variable that
  reuses an installed browser is only in a comment in `vitest.config.ts`.
- **Approval step.** Clear: components.md and decisions.md both say a new
  component needs the repo owner's approval. That worked as written.

## What I invented (also in `docs/gaps.md`)

The Pagination component and its props (`page`, `pageCount`, `getHref`,
`label`), and every choice in guesses 3 to 10.

## Files

- `design-system/src/components/Pagination/` (Pagination.tsx,
  Pagination.module.css, Pagination.stories.tsx, index.ts)
- `design-system/src/index.ts` (export)
- `design-system/generated/component-manifest.json` (regenerated)
- `design-system/test/pagination.test.tsx`
- `design-system/docs/gaps.md` (entry for Pagination)
- `reports/2026-12-20-context-kit-test.md` (this report)
