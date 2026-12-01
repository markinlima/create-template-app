# @web/ui — AI Instructions

## What it is

The base UI component library of the web libs: buttons, dialogs, inputs,
selects, cards and the other presentational building blocks. It has no
business logic and knows nothing about the app.

## Main technologies

- [Base UI](https://base-ui.com/) (headless, accessible primitives)
- [Tailwind CSS 4](https://tailwindcss.com/) + [Tailwind Variants](https://www.tailwind-variants.org/)
- [Lucide](https://lucide.dev/) icons, [Embla](https://www.embla-carousel.com/) for the carousel
- TypeScript (strict)

## Useful scripts

Run from `packages/web/ui`:

- `bun run lint` — type-check plus Biome check; run it after every change
- `bun run lint:fix` — Biome check with auto-fix
- `bun run ts:check` — TypeScript type-check only

## Rules for changing it

- Every component is a compound component (root plus parts through `Object.assign`).
  See [`.agents/rules/web/react/compound-components.md`](../../../.agents/rules/web/react/compound-components.md).
- Keep it presentational and generic: no API calls, no routing, no app state.
  Generic hooks belong to `@web/shared`.
- Colors and spacing are theme tokens (`bg-background`, `text-foreground`, ...),
  never fixed values.
- A new popup uses the motion constants of the `constants/` folder instead of
  its own classes. The motion is not imported by consumers.
- A controlled dialog is closed by the app, not by the lib.

## Docs

- [docs/overview.md](./docs/overview.md) — what the lib is, what it does not do, its scope and vocabulary.
- [docs/usage.md](./docs/usage.md) — install, setup in the app, every component and its parts, examples.
- [docs/best-practices.md](./docs/best-practices.md) — recipes from the apps, configuration, common mistakes, testing.
