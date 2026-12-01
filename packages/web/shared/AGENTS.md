# @web/shared — AI Instructions

## What it is

Framework-agnostic utilities, React hooks and small libs shared by the web app and the other web packages: formatters, random helpers,
the `dayjs` setup, toggle hooks and the helpers for the infinite-data cache of the API.

## Entries

- `@web/shared/utils` — formatters, random helpers, `safer`, `sleep`, `detectPlatform`.
- `@web/shared/hooks` — `useDisclosure`, `useToggle`, `useFullscreen`, `useElementSize`, `useIsMobile`.
- `@web/shared/lib` — `dayjs` with the relative-time plugin and the `pt-br` locale.
- `@web/shared/infinite-data` — helpers that patch the TanStack Query cache of the API. Its own entry, so apps without it do not take
  Immer and TanStack Query.

## Main technologies

- TypeScript (strict), React hooks
- [`bun:test`](https://bun.com/docs/test/writing-tests) for tests
- [dayjs](https://day.js.org/), [Immer](https://immerjs.github.io/immer/), TanStack Query types

## Useful scripts

Run from `packages/web/shared`:

- `bun run test` — run the `bun test` suite
- `bun run lint` — type-check plus Biome check; run it after every change
- `bun run lint:fix` — Biome check with auto-fix
- `bun run ts:check` — TypeScript type-check only

## Rules for changing this lib

- **Only generic code lives here.** If something needs the app (its API client, toasts, routes, env), it stays in the app or receives it
  through parameters.
- **No components and no styling**: UI belongs to `@web/ui`.
- **`utils/infinite-data` works on the API's cache types** from `@shared/routes` (`OpenApiTag`, `PaginationType`, `DataShape`,
  `CursorPaginationMeta`). Don't rename those imports here.
- **A new file is exported from the `index.ts` of its entry.** Every util has a test beside it.
- Function parameters follow [the code standards](../../../.agents/rules/typescript/code-standards.md).
- Structure: see [web-lib-structure](../../../.agents/rules/web/libraries/web-lib-structure.md).

## Docs

- [docs/overview.md](docs/overview.md) — what the lib is, what it does not do, where it sits, and its vocabulary.
- [docs/usage.md](docs/usage.md) — install, the public API of each entry, and examples.
- [docs/best-practices.md](docs/best-practices.md) — how the libs use it, recipes, pitfalls, edge cases and testing tips.

## Memory

Check `.agents/memory/` before working here (testing setup).
