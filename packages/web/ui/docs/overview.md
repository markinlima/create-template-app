# @web/ui overview

`@web/ui` is the base component library of the web apps: buttons, dialogs,
inputs, selects, cards, tooltips, sidebar and the other presentational
building blocks.

## The problem it solves

Every web app needs the same visual pieces, built on accessible headless
primitives, with the same look and the same motion. Writing them again in each
app drifts over time. `@web/ui` keeps one copy and reads its colors from the
app's theme tokens, so an app only chooses its colors, not its components.

## What it does

- Provides one component per folder, each one a compound component
  (a root plus its parts, such as `Dialog.content`).
- Builds on [Base UI](https://base-ui.com/) primitives for behavior and
  accessibility (focus, keyboard, portals, ARIA).
- Styles them with Tailwind CSS 4 and Tailwind Variants.
- Animates every popup (dialog, drawer, popover, menus, tooltip, hover card,
  accordion, fullscreen) with the same enter and leave motion. The motion uses
  Base UI's `data-starting-style` and `data-ending-style` attributes, not Radix's
  `data-[state]` selectors and keyframes.

## What it does not do

- No business logic, no API calls, no routing, no app state.
- No application copy beyond generic labels of its own parts.
- No colors of its own: every color is a theme token (`bg-background`,
  `text-foreground`, `bg-primary`, ...) that the app's theme defines.
- No hooks for the app in general. Generic hooks belong to `@web/shared`.

## Where it sits

| Aspect         | Value                                                                                            |
| -------------- | ------------------------------------------------------------------------------------------------ |
| Scope          | `packages/web/*`: a frontend-only lib                                                            |
| Who imports    | `apps/web` and the other `@web/*` libs (for example `@web/form`, `@web/toast`)                   |
| Depends on     | `@web/shared` (used by the sidebar for `useIsMobile`), Base UI, Tailwind Variants, Lucide, Embla |
| Depended on by | `@web/alert`, `@web/form`, `@web/toast`, `apps/web`                                              |

Imports follow the rule in [package dependencies](../../../../.agents/rules/typescript/package-dependencies.md):
`@web/ui` never imports from `@backend/*`.

## Vocabulary

- **Compound component**: a root component with its parts attached to it
  (`Card.header`, `Card.content`). Each part lives in its own file.
- **Part**: one piece of a compound component. Parts are camelCase.
- **Theme token**: a Tailwind color class that reads a CSS variable set by the
  app (`--primary`, `--background`, ...). See [usage](./usage.md#styling).
- **Motion constant**: the Tailwind classes that animate an opening popup. They
  are internal to the lib and used through the components, not imported.
- **Preset**: a ready-made composition of parts. The only preset today is
  `Dialog.presets.confirmation`.
