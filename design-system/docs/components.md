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

### The doc comment

The manifest reads the JSDoc block right above the exported function. The
first line is `Name: one-sentence summary.` Then `Use when:`,
`Don't use when:` and `Options:` (each may wrap onto more lines), a blank
line, and `Notes:` for markup, Base UI parts, tokens and accessibility.
Name the component to use instead in each "Don't use when" case. From
`Divider.tsx`:

```tsx
/**
 * Divider: a thin horizontal line between page regions.
 *
 * Use when: two page-level regions need a visible boundary, such as under the page header
 * and above the page footer.
 * Don't use when: separating items in a list or rows in a table (use Stack gap or DataTable);
 * grouping related content (use spacing); the line would be vertical (not supported).
 * Options: none. It is always horizontal, full width, and uses the decorative border colour.
 *
 * Notes: Wraps Base UI Separator (role="separator", horizontal). The line uses
 * color-border-default, a decorative border, so it is not in the contrast list.
 */
export function Divider() { … }
```

Each prop gets its own JSDoc line; the manifest copies it as the prop's
description.

### Stories

Import types from `@storybook/react-vite` and test helpers from
`storybook/test`. The title is `Components/<Name>` (layout components use
`Layout/<Name>`). Write one story per meaningful state; give a story a
`play` function when it has behaviour to prove (a role, an attribute, a
keyboard step). Every story also runs axe in Chromium during
`npm run check`, so a story that fails contrast or ARIA fails the build.
From `Divider.stories.tsx`:

```tsx
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Divider } from './Divider';

const meta = {
  title: 'Components/Divider',
  component: Divider,
} satisfies Meta<typeof Divider>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
```

### Focus ring

Every focusable part shows the shared ring from
`src/internal/focus.module.css`. Compose it in the component's CSS instead
of writing an outline:

```css
.trigger {
  composes: focusRing from '../../internal/focus.module.css';
}
```

It applies on `:focus-visible` only, with `border-width-focus` as width and
offset and `color-border-focus` as colour.

### Tests beyond stories

Stories cover look, ARIA and contrast. Also add a file in `test/` when the
component must work without JavaScript (render it with
`renderToString`, as in `test/ssr.test.tsx`) or has logic the stories
do not show case by case (such as Pagination's page truncation).
`validate` does not require it; the reviewer does.

### Running the checks

`npm run check -w design-system` runs every check. Story tests need
Chromium: run `npx playwright install chromium` once, or set
`QB_CHROMIUM_PATH` to a Chromium you already have to skip the download.
