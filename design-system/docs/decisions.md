# Design-system decisions

Owner: the repo owner, Banu (GitHub `banuakman`). Recorded 2026-12-02.

## The problem this system solves

The question bank will grow from one Grade 7 page to Grades 6-8 and the
Regents courses, built partly by AI agents. Without a shared system each
screen invents its own colours, spacing and controls, accessibility is
re-checked by hand, and an agent has nothing to ground its output in. This
system gives secondary education math teachers one consistent, accessible
interface, and gives every contributor (human or agent) one source of
tokens, one set of components and rules that the build enforces.

## Build vs adopt: Base UI, not Material UI or Tailwind

- **Adopt behaviour, build the look.** Base UI is unstyled: it ships the
  hard parts (focus, keyboard, ARIA, positioning) and none of the
  appearance. Our tokens then own every visual value.
- **Not Material UI.** It brings Google's visual language and its own theme
  object, which would compete with our tokens as the source of truth, and
  it adds weight we would mostly override.
- **Not Tailwind.** Utility classes put raw scale values in markup, where a
  check cannot tell purpose from hue; the brief also asks for CSS Modules
  reading semantic variables. A purpose-named token is the unit of
  consistency here, not a utility class.
- **TanStack Table** for the table: headless sorting with a real `<table>`
  we render ourselves, so it works in server HTML.

## Who owns and decides

| Decision | Who |
| --- | --- |
| Consistency of the whole system | the repo owner |
| Token names and the naming grammar | the repo owner approves; anyone proposes |
| A new component, variant or token | the repo owner approves before it is built |
| A breaking change | the repo owner approves; it needs a major version |
| Merging | the repo owner |
| The version bump | the pull request's author proposes it; the repo owner checks it when merging |

An agent never decides these. It lists what it needed and could not find
(see the agent rules in the root `CLAUDE.md`).

## Versioning

`@qb/design-system` uses semantic versioning, starting at 0.1.0.

- **Patch:** a fix that changes no name, prop or value a screen relies on.
- **Minor:** a new token, component, variant or optional prop.
- **Major:** a rename or removal of a token, component, prop or allowed
  value; a changed default; a token value change that alters meaning (not
  a tint adjustment). While below 1.0.0, breaking changes bump the minor
  version and are listed in the PR description.

**Who bumps it (approved by the repo owner 2026-12-20):** the pull request
that changes the package bumps `version` in `design-system/package.json`
in the same pull request, by the rules above, and says which kind of bump
and why in its description. Run
`npm version <patch|minor|major> -w design-system --no-git-tag-version`
from the repository root so `package-lock.json` follows. The repo owner
checks the bump when merging. A pull request that changes only docs,
stories or tests does not bump it.

## Deprecation

1. Mark it: `$deprecated` with the reason and `replacedBy` on a token; a
   `@deprecated` JSDoc tag naming the replacement on a prop or component.
2. Keep it working for at least one minor version, and until no code in
   `/web` uses it.
3. Remove it in the next major version (or minor while below 1.0.0).

`validate` checks that a deprecated token's replacement exists and is not
deprecated itself.
