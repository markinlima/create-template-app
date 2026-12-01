# @web/detect-adblock — AI Instructions

## What it is

Detects, in the browser, whether an ad blocker is on. A page cannot ask the browser, so `detectAdblock()` looks for the effects
of a blocker and answers `true` as soon as one of them shows. It only detects: what to do with the answer belongs to the app.

## Entries

- `@web/detect-adblock` — `detectAdblock()` and its types. Browser only.
- `@web/detect-adblock/vite` — `adblockBait()`, the Vite plugin that serves the bait script.

## Main technologies

- TypeScript (strict)
- [`bun:test`](https://bun.com/docs/test/writing-tests) for tests
- No runtime dependencies in the main entry. Browser only (it uses `document` and `fetch`).
- [Vite](https://vite.dev/) plugin API, for the `vite` entry only

## Useful scripts

Run from `packages/web/detect-adblock`:

- `bun run test` — run the `bun test` suite
- `bun run lint` — type-check plus Biome check; run it after every change
- `bun run lint:fix` — Biome check with auto-fix
- `bun run ts:check` — TypeScript type-check only

## Rules for changing this lib

- **Don't import `vite` from the main entry**: the browser bundles it.
- **Blockers match by resource type, address and query string.** A request probe must be the same request the real code makes (same
  method and query), and a script probe uses `<script>`, never `fetch`.
- **The bait file must exist.** A missing file fires the script's `error` event, which counts as a blocker. The app registers `adblockBait()`
  and keeps its `ownBaitUrl` equal to the plugin's `path`.
- Every probe resolves, never rejects. An error or a hidden element counts as "blocked"; a slow answer counts as "not blocked".
- The lib doesn't know Umami or Sentry: the app builds the `requests` from its own envs.
- Function parameters follow [the code standards](../../../.agents/rules/typescript/code-standards.md).

## Docs

- [docs/overview.md](docs/overview.md) — the problem the lib solves, what it does not do, where it sits and its vocabulary.
- [docs/usage.md](docs/usage.md) — install, the public API of both entries, and examples.
- [docs/best-practices.md](docs/best-practices.md) — the Vite setup, recipes, recommended config, pitfalls, edge cases and testing tips.

## Memory

Check `.agents/memory/` before working here (testing setup).
