# @web/toast — AI Instructions

## What it is

The toast system of the web libs: a programmatic `toast` API, the provider that
renders the toasts, and a customizable base toast.

## Main technologies

- [Base UI Toast](https://base-ui.com/react/components/toast)
- [Tailwind CSS 4](https://tailwindcss.com/). The basic toasts use `Button` from `@web/ui`
- [`bun:test`](https://bun.com/docs/test/writing-tests) for tests
- TypeScript (strict)

## Useful scripts

Run from `packages/web/toast`:

- `bun run test` — run the `bun test` suite
- `bun run lint` — type-check plus Biome check; run it after every change
- `bun run lint:fix` — Biome check with auto-fix
- `bun run ts:check` — TypeScript type-check only

## Rules for changing it

- Compound components, see [`.agents/rules/web/react/compound-components.md`](../../../.agents/rules/web/react/compound-components.md).
- Each position has its own Base UI provider and manager. Do not merge them:
  Base UI stacks and animates the toasts of one provider together.
- The stacking animation lives in `toast.css`, which the app imports. Everything
  else is Tailwind classes on the theme tokens.
- No toast is fired from this package. Whether a failed request toasts is an
  app decision.

## Docs

- [docs/overview.md](./docs/overview.md) — what the lib is, what it does not do, its scope and vocabulary.
- [docs/usage.md](./docs/usage.md) — setup in the app, the `toast` API, custom toasts, positions, provider props, replacing the basic toast, exports.
- [docs/best-practices.md](./docs/best-practices.md) — recipes from the app, choosing a variant, pitfalls, mobile, testing.
