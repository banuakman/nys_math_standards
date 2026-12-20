# Foundations: tokens

The token source is DTCG JSON in `design-system/tokens/`. It is the only
place a design value is written. `npm run tokens -w design-system` generates
`generated/tokens.css`, `generated/tokens.ts` and `generated/tokens.json`;
never edit those by hand (CI fails if they drift).

## Tiers

| Tier | Folder | Names | Who may use it |
| --- | --- | --- | --- |
| Primitive | `tokens/primitives/` | numeric scale steps: `color.slate.200`, `space.400` (16px), `radius.100` | the semantic tier only. Not emitted as CSS variables. |
| Semantic | `tokens/semantic/` | purpose: `--qb-color-background-surface` | components, via `var(--qb-…)` |
| Theme | `tokens/themes/` | the same semantic paths | overrides semantic values only; the build rejects a primitive or an unknown name |

Light is the only theme. A new theme is one file in `tokens/themes/` that
sets semantic paths to other primitives; the build emits it as
`[data-qb-theme="<name>"] { … }`.

## Naming grammar

```
--qb-{category}-{property}-{variant}
```

- `qb`: the prefix, always.
- `category`: `color`, `space`, `radius`, `border-width`, `font`, `size`.
- `property`: what it styles. Colour: `background`, `content` (text and
  icons), `border`. Space: `gap` (between items), `inset` (padding).
  Font: `family`, `size`, `weight`, `line-height`, `numeric`.
- `variant`: the purpose, optionally followed by a state:
  `surface`, `muted`, `accent`, `accent-hover`, `on-accent`, `disabled`.
  Space and size variants are t-shirt steps (`xs` … `3xl`) or a named part
  (`control-block`, `page-max`).

Names state purpose, never a hue: `--qb-color-content-muted`, not
`--qb-color-slate-600`. `validate` fails a hue word in a semantic name and a
colour token used on the wrong property (a `background-*` token on `color`).

## The three intent families

| Family | For | Tokens |
| --- | --- | --- |
| accent | links, selection (including the current location, such as the current page or tab) and the one primary action | `background-accent`, `-accent-hover`, `-accent-subtle`, `content-accent`, `-accent-hover`, `-on-accent`, `border-accent`, `border-focus` |
| notice | information that needs attention, such as the "Secondary" and "Former standard" tags | `background-notice`, `content-notice`, `border-notice` |
| danger | destructive actions and errors only | `background-danger`, `content-danger`, `border-danger` |

Accent is the brand colour, but no token is named after the brand: function
names (`accent`, `notice`, `danger`) are separate from the hue primitives
they point at, so the brand hue can change in one place.

Disabled tokens (`background-disabled`, `content-disabled`,
`border-disabled`) are for controls that cannot be used right now. Use
them only on an element the markup marks as inactive: a native `disabled`
attribute, or `aria-disabled="true"` on a button or link. That is what
makes WCAG's contrast exemption apply, and what axe checks; disabled
colours on a plain `<span>` or `<div>` fail the contrast test.

## Descriptions and deprecation

Every semantic token has a `$description` of exactly two sentences:
"Use for …." then "Don't use for …." Read them in `generated/tokens.json`.

Deprecation is machine-readable (nothing is deprecated yet):

```json
"old-name": {
  "$value": "{color.slate.600}",
  "$deprecated": "Use color.content.muted. Removed in 1.0.0.",
  "$extensions": { "qb": { "replacedBy": "color.content.muted" } }
}
```

`$deprecated` is the DTCG field (true or a reason). `replacedBy` must name an
existing semantic token that is not itself deprecated. The build copies both
into `generated/tokens.json` (`deprecated`, `replacedBy`).

## Values

Inter for UI with tabular numerals for numbers compared in columns; system
monospace for standard codes. Sizes 13, 14, 16, 20, 28. Weights 400 and
600. Line height 1.35 for headings, 1.5 for body. Spacing 4, 8, 12, 16, 24,
32, 48. Radius 6 and 8. 1px borders, 2px accent focus ring. Borders, no
shadows. Page content is at most 1200px wide. Anything pressable is at least 24px
wide and tall (`size-target-min`, WCAG 2.5.8). The exact name of each is in
`generated/tokens.json`.
