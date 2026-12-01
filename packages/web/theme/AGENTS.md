# @web/theme — AI Instructions

## What it is

The theme system of the web apps: it defines what a theme is and manages the
chosen one. It does **not** contain any theme: the app defines its own, grouped
by the level a user needs to use them.

## Main technologies

- React (provider and hook), Zustand (state and persistence), CSS variables on the `<body>`
- [`bun:test`](https://bun.com/docs/test/writing-tests) for tests
- TypeScript (strict)

## Useful scripts

Run from `packages/web/theme`:

- `bun run test` — run the `bun test` suite
- `bun run lint` — type-check plus Biome check; run it after every change
- `bun run lint:fix` — Biome check with auto-fix
- `bun run ts:check` — TypeScript type-check only

## Rules for changing it

- `level` is a plain number. Mapping a plan or a role to a level is the app's
  job; the lib never knows what a level means.
- Do not read the session, the router or any app state here.
- Every theme defines every color token (`defineTheme` enforces it). A new token
  is added to `ThemeColors` and to every theme of the app together.
- Only the theme name is persisted. Do not persist colors.
- Keep one store per app: `createTheme` is called once by the app.

## Docs

- [docs/overview.md](./docs/overview.md) — what the lib is, what it does not do, its scope and vocabulary.
- [docs/usage.md](./docs/usage.md) — defining themes, the registry, `createTheme`, the provider, `useTheme`, CSS mapping, exports.
- [docs/best-practices.md](./docs/best-practices.md) — levels, persistence, pitfalls, edge cases, testing.

## Memory

Check `.agents/memory/` before starting work here (testing setup).
