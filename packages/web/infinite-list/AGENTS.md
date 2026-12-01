# @web/infinite-list — AI Instructions

## What it is

The infinite list of a web app, kept generic so another project can reuse it: a
virtualized list, a simple list, and the scroll container they live in. It knows
nothing about the data source or the router.

## Main technologies

- [TanStack Virtual](https://tanstack.com/virtual) and `react-intersection-observer`
- [Tailwind CSS 4](https://tailwindcss.com/) for the few default styles
- [`bun:test`](https://bun.com/docs/test/writing-tests) for tests
- TypeScript (strict)

## Useful scripts

Run from `packages/web/infinite-list`:

- `bun run test` — run the `bun test` suite
- `bun run lint` — type-check plus Biome check; run it after every change
- `bun run lint:fix` — Biome check with auto-fix
- `bun run ts:check` — TypeScript type-check only

## Rules for changing it

- Keep it free of app code: no router, no data fetching, no `@web/ui`. Scroll
  restoration comes in through `initialScrollOffset`, which the app feeds from
  its router.
- Compound components, see [`.agents/rules/web/react/compound-components.md`](../../../.agents/rules/web/react/compound-components.md).
- Slots return `ReactNode` and are called with props. Consumers never use them
  as plain function components.
- The `isFetchingNextPage` prop comes from the query's `isFetchingNextPage`, never
  from `isFetching`: the list relies on it to pause the trigger and to show errors.
- A failed page does not retry by itself. `isNextPageError` swaps the loader for
  the error slot, and its `retry` calls `onScrollNearEnd`.
- Keyboard navigation is off by default. When on, only the most recently mounted
  list reacts.

## Docs

- [docs/overview.md](./docs/overview.md) — what the lib is, what it does not do, its scope and vocabulary.
- [docs/usage.md](./docs/usage.md) — the data props, the slots, both lists, the scroll container, scroll restoration, keyboard navigation, types.
- [docs/best-practices.md](./docs/best-practices.md) — recipes, grid loaders, configuration, common mistakes, edge cases, testing.

## Memory

Check `.agents/memory/` before working here (testing setup).
