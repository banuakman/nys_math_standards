# Components

The inventory is generated, not written: read
`design-system/generated/component-manifest.json` for every component's
props, allowed values, defaults, Use when / Don't use when / Options, its
stories and the tokens it reads. Storybook shows each state
(`npm run storybook -w design-system`).

## What this file adds to the manifest

- **Import** everything from `@qb/design-system`, and import
  `@qb/design-system/tokens.css` once at the app root.
- **No styling props.** Components take no `className` or `style`. If a
  component cannot look the way a screen needs, that is a gap: record it in
  `gaps.md`, do not override it.
- **Composition.** Button, Link and FilterChip pass native attributes
  through, so a Tooltip can wrap them. Tag, StandardCode and the layout
  components do not.
- **Base UI owns behaviour.** Focus, keyboard, ARIA and open/close state
  come from Base UI. Never add `onKeyDown`, `tabIndex` or `role` to rebuild
  what a Base UI part already does.
- **Server HTML.** DataTable renders a real `<table>`; sorting needs
  JavaScript, reading does not. SearchField renders a named input, so a
  plain GET form works without JavaScript.

## Adding a component

A new component needs the repo owner's approval first (`decisions.md`).
Then, in `src/components/<Name>/`: `<Name>.tsx` with the doc comment
(Use when / Don't use when / Options, then Notes), `<Name>.module.css`
reading semantic tokens only, `<Name>.stories.tsx` with one story per
meaningful state, and `index.ts`; export it from `src/index.ts`; run
`npm run manifest -w design-system`. `validate` fails if any of these is
missing.
