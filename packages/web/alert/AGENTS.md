# @web/alert — AI Instructions

## What it is

The alerts of a web app: a dialog that shows notices page by page, each one
only once, with an importance that decides how the user can close it. The app
gives it the list; what is inside each alert is drawn by the component of its
content `type`.

## Main technologies

- [Base UI Dialog](https://base-ui.com/react/components/dialog), through [`@web/ui`](../ui/AGENTS.md)
- [@tanstack/markdown](https://tanstack.com/markdown) for the text of a markdown alert
- [Tailwind CSS 4](https://tailwindcss.com/)
- [`bun:test`](https://bun.com/docs/test/writing-tests) for tests
- TypeScript (strict)

## Useful scripts

Run from `packages/web/alert`:

- `bun run test` — run the `bun test` suite
- `bun run lint` — type-check plus Biome check; run it after every change
- `bun run lint:fix` — Biome check with auto-fix
- `bun run ts:check` — TypeScript type-check only

## Rules for changing it

- Compound components, see [`.agents/rules/web/react/compound-components.md`](../../../.agents/rules/web/react/compound-components.md).
- Keep it free of app code: no router, no data fetching. The list of alerts, the
  user's key and the custom kinds come in through props.
- Colors come from the theme tokens, never from fixed values.
- The `id` of an alert is the memory of "seen": never change it for an alert that
  exists.
- The built-in `markdown` kind cannot be replaced; a custom kind gets its own `type`.
- No confirmation checkbox: an alert that needs an action is a custom kind of content.

## Docs

- [docs/overview.md](./docs/overview.md) — what the lib is, what it does not do, its scope and vocabulary.
- [docs/usage.md](./docs/usage.md) — mounting `AlertCenter`, the content fields, importance, the parts, `useAlertQueue`, custom kinds, exports.
- [docs/best-practices.md](./docs/best-practices.md) — recipes from the app, the seen key per user, importance, pitfalls, testing.

## Memory

Check `.agents/memory/` before working here (testing setup).
