# @web/analytics — AI Instructions

## What it is

Typed client-side wrapper over the Umami tracker script (`window.umami`): custom events, plus a helper to build share URLs with UTM params.

## Main technologies

- TypeScript (strict)
- [`bun:test`](https://bun.com/docs/test/writing-tests) for tests
- No runtime dependencies

## Useful scripts

Run from `packages/web/analytics`:

- `bun run test` — run the `bun test` suite
- `bun run lint` — type-check plus Biome check; run it after every change
- `bun run lint:fix` — Biome check with auto-fix
- `bun run ts:check` — TypeScript type-check only

## Rules for changing this lib

- Events are sent from the browser, never through `@umami/node`: a server send loses the visitor session and the UTM link.
- Keep the lib generic: the app owns the event names and payloads. Do not add event names here.
- Payloads stay flat (`string | number | boolean`), with no free text and no personal data.
- `identify` takes an internal id only, and the caller decides when a visitor agreed to it.
- Every call to `window.umami` stays inside `try/catch`: analytics must never break the UI.
- Function parameters follow [the code standards](../../../.agents/rules/typescript/code-standards.md).

## Docs

- [docs/overview.md](docs/overview.md) — the problem the lib solves, what it does not do, where it sits and its vocabulary.
- [docs/usage.md](docs/usage.md) — install, the public API and examples of `createTracker`, `track`, `identify` and `withUtm`.
- [docs/best-practices.md](docs/best-practices.md) — how the app uses it, recipes, recommended config, common mistakes, edge cases and testing tips.

## Memory

Check `.agents/memory/` before working here (testing setup).
