# Design-system benchmark

Checked 2026-12-03 (updated after the repo owner's four changes) on branch `claude/project-thread-jfe3hi`. Commands run
from the repository root; `npm run check -w design-system` runs every check
(it needs Chromium for the story tests, see the README).

| # | Criterion | Status | Proof |
| --- | --- | --- | --- |
| 0.1 | Problem named | met | `design-system/docs/decisions.md` "The problem this system solves" |
| 0.3 | Build-vs-adopt decision written | met | `decisions.md` "Build vs adopt" (Base UI over Material UI and Tailwind) |
| 0.4 | Named owner | met | `decisions.md`: the repo owner, Banu (`banuakman`) |
| 1.1 | Tokens are the single source | met | `design-system/tokens/`; `npm run tokens:check -w design-system` fails if `generated/` drifts |
| 1.2 | Tiers separated | met | `tokens/primitives/` vs `tokens/semantic/`; `scripts/build-tokens.mjs` fails a semantic token that does not reference a primitive |
| 1.3 | Components use only semantic tokens; the build fails otherwise | met | `npm run validate -w design-system` rules C1, C2 (CI job "Design system checks") |
| 1.4 | Primitives hidden from the component layer | met | `generated/tokens.css` emits semantic variables only; `test/tokens.test.ts` "emits only semantic tokens" |
| 1.5 | Naming grammar written | met | `foundations.md` "Naming grammar" |
| 1.6 | Names state purpose | met | `validate` rule T3 (no hue words); rule C3 (colour and space tokens only on their property) |
| 1.7 | Numeric primitive scales | met | `tokens/primitives/*.json`; `validate` rule T4 (four named exceptions: white, two font stacks, tabular-nums) |
| 1.8 | Brand separate from function | partly | Function names (accent, notice, danger) point at hue primitives, so the brand hue changes in one place (`foundations.md`). There is no separate brand tier; nothing names the brand. |
| 1.9 | Every semantic token described | met | `validate` rule T1 (one "Use for" and one "Don't use for" sentence); T2 (accent, notice, danger name the other two) |
| 1.10 | Machine-readable deprecation | met | DTCG `$deprecated` plus `$extensions.qb.replacedBy`, copied to `generated/tokens.json`; `validate` rule T5. Nothing is deprecated yet. |
| 1.11 | Themes override one tier | met | `tokens/themes/`; `test/tokens.test.ts` (a theme overrides a semantic token; overriding a primitive or inventing a token fails) |
| 2.1 | Wrap primitives | met | Button, SearchField, FilterChip, Switch, Tooltip wrap Base UI; DataTable uses TanStack Table and Base UI Button; Link, Tag, StandardCode are native elements (`generated/component-manifest.json` `notes`) |
| 2.2 | Typed props | met | Union types with defaults in every component; `validate` rule C5 (optional props declare a default), C6 (no className or style) |
| 2.3 | Generated manifest | met | `generated/component-manifest.json`; `npm run manifest:check -w design-system` |
| 2.4 | Every component states intent | met | Doc comments, copied to the manifest; `validate` rule C4 |
| 2.5 | Compose downward | partly | StandardCode composes Tag and EmptyState composes Heading; stories compose layout and components. No check stops a component importing a screen-level module. |
| 2.6 | Layout vocabulary | met | Stack, Cluster, Split, Columns, Grid, Page; `layout.md`; gaps take space token names only (typed `SpaceGap`) |
| 2.7 | Lean docs | met | Six docs in `design-system/docs`, about 2,200 words in all; the inventory itself is generated |
| 3.1 | Root context file | met | `CLAUDE.md` |
| 3.2 | Context file is an index | met | `CLAUDE.md` opens with an index; the 19 data decisions moved word for word to `docs/data-decisions.md`. What remains (sources, PDF findings, working rules, layout, agent rules) is short and needed on every task. |
| 3.3 | Only what the model doesn't know | partly | Docs point to the manifest and tokens instead of repeating them; judged by hand, no check |
| 3.4 | Ground before writing | partly | Agent rule 1 in `CLAUDE.md` (read manifest and tokens, stop if unreadable). Written, not enforceable by code. |
| 3.5 | Decisions in plain text | met | `decisions.md`, `gaps.md` |
| 3.6 | Say what not to do | met | Every token's "Don't use for", every component's "Don't use when", agent rules 3 and 4 |
| 4.1 | Rules enforced by code | met | `scripts/validate.ts`, `scripts/check-contrast.ts`, ESLint; CI job "Design system checks" |
| 4.2 | Contrast measured | met | `npm run check:contrast -w design-system`: all 21 required pairs pass WCAG AA, including control outlines (`border-strong`, slate-450, 3.46:1 and 3.31:1) |
| 4.3 | Accessibility check per story | met | `.storybook/preview.ts` `a11y.test: 'error'`; `npm run test:stories -w design-system` runs axe on all 68 stories |
| 4.4 | Generated output checked against manifest and tokens | met | `validate` runs on every file in `src/`, new ones included; it caught the EmptyState below |
| 7.1 | Decision owners written | met | `decisions.md` "Who owns and decides" |
| 7.2 | Breaking-change rules written | met | `decisions.md` "Versioning" and "Deprecation" |

## 4.6 test: EmptyState from the context kit only

`src/components/EmptyState/` was written from `CLAUDE.md`, the six docs,
`generated/component-manifest.json` and `generated/tokens.json`, without
opening another component's source.

Caveat: the plan was to have a fresh agent with no other context run this
test. Starting that agent failed (an account error), so it was run by the
same session that wrote the kit. The result shows the checks work; it is a
weaker test of whether the docs alone are enough.

Rounds:
1. All checks passed, but the padding used `space-gap-3xl`, a gap token,
   because no inset token gives the 48px a centred empty block wants.
   Nothing caught it: `validate` checked colour tokens against properties,
   not space tokens.
2. Added rule C3 for space tokens (`space-gap-*` on gap and margin only,
   `space-inset-*` on padding only) with a unit test. `validate` then
   failed: `C3 src/components/EmptyState/EmptyState.module.css:6:
   var(--qb-space-gap-3xl) is a space-gap token used on "padding"`.
3. Switched to `space-inset-page` / `space-inset-surface`. Every check
   passes: tokens, manifest, validate, contrast, lint, types, 22 unit tests,
   64 story tests with axe.

Had to invent or approximate:
- The component itself and its props (`title`, `description`, `action`,
  `headingLevel`). Approved for this test only.
- `headingLevel` (2 | 3 | 4, default 3): there is no Heading component, so
  the heading element and its styling were improvised from font tokens.
- Vertical padding: 24px (`inset-page`) instead of a roomier value, since
  no inset token is larger.
- Description width capped at half the page width token.
- The kit says nothing about loading or error states; EmptyState says so.

Follow-up, 2026-12-03 (the repo owner's changes):
- The improvised heading is replaced by a Heading component (levels 1-3,
  size from the type scale). EmptyState's `headingLevel` is now 2 or 3 and
  renders Heading.
- The padding is now `space-inset-region-block` (48px) and
  `space-inset-region-inline` (32px), new tokens for standalone regions.
- Still approximated: the description's width cap (half the page width
  token).
