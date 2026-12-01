# @web/form — AI Instructions

## What it is

The form system of a web app, built on TanStack Form: the form hook factory,
the `Form`, `Field` and `StepForm` compounds, and the built-in fields (text,
select, password, one-time code, crop image, ...).

## Main technologies

- [TanStack Form](https://tanstack.com/form)
- [`@web/ui`](../ui/AGENTS.md) for the visual controls, [`@web/shared`](../shared/AGENTS.md) for helpers
- [Zod](https://zod.dev/) (validation schemas live in the consuming code)
- TypeScript (strict)

## Useful scripts

Run from `packages/web/form`:

- `bun run lint` — type-check plus Biome check; run it after every change
- `bun run test` — the `bun test` suite
- `bun run lint:fix` — Biome check with auto-fix
- `bun run ts:check` — TypeScript type-check only

## Rules for changing it

- Compound components, see [`.agents/rules/web/react/compound-components.md`](../../../.agents/rules/web/react/compound-components.md).
- Keep it free of app code: no API calls, toasts or routing. They come in through
  callbacks or through components the app registers.
- Product fields and forms (a login, a feed filter) stay in the app. Only fields
  that any app can use go in the lib.
- A control's props from the consuming code go first; the lib's own props
  (`id`, `name`, `value`, `onChange`, `onBlur`, aria) come after and cannot be
  overridden.
- Every control gets its ids and aria from `useFieldAria`. Put a control, its
  label and its error inside the same `Field`.
- `Form.*`, `StepForm.step` and `StepForm.buttons` read a context: render them
  inside `<form.AppForm>` (or a field, for the buttons).
- One function per file in `utils/`.

## Docs

- [docs/overview.md](./docs/overview.md) — what the lib is, what it does not do, its scope and vocabulary.
- [docs/usage.md](./docs/usage.md) — `createAppForm`, the form and field parts, every built-in field, `CropImageField`, `StepForm`, exports.
- [docs/best-practices.md](./docs/best-practices.md) — recipes from the apps, where each error shows, pitfalls, configuration, testing.
