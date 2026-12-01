# @web/seo — AI Instructions

## What it is

The SEO of a web app, as a library, with three entries: the runtime of the site (`@web/seo`), the tags of a head as pure functions
(`@web/seo/head`) and a Vite plugin that writes the tags at build time (`@web/seo/vite`).

## Main technologies

- [Vite](https://vite.dev/) plugin API; `parseSync` of Vite (the parser of the route files, which are read and never run)
- [Zod](https://zod.dev/) for the page schema
- [`bun:test`](https://bun.com/docs/test/writing-tests) for tests
- TypeScript (strict)

## Useful scripts

Run from `packages/web/seo`:

- `bun run test` — run the `bun test` suite (every `*.test.ts`)
- `bun run lint` — type-check plus Biome check; run it after every change
- `bun run ts:check` — TypeScript type-check only

## Rules for changing this lib

- **Never write a tag by hand.** Add an option to `buildMeta`; every value goes through `escapeHtml`.
- **Don't import `vite` from the runtime entry or from `head/`**: the browser and the web server bundle them. Don't import `vite/` from `head/` or the runtime root.
- **`head/` runs anywhere** (Bun, Node, the browser): no DOM and no I/O. What touches the DOM lives in the runtime root.
- **Don't run route files** to read their SEO. Add the data as a literal in `staticData.seo`. A title built from params or data goes in the route's `head`.
- **Functions**: one file per function, named after it, with its test beside it. Export from an entry's `index.ts` only what consumers need.
- Dependencies: a library the project already uses is fine; a new one is asked first, see
  [library-dependencies](../../../.agents/rules/web/libraries/library-dependencies.md).
- Structure: see [web-lib-structure](../../../.agents/rules/web/libraries/web-lib-structure.md).

## Docs

- [docs/overview.md](docs/overview.md) — the three entries, what the lib does and does not do, and its vocabulary.
- [docs/usage.md](docs/usage.md) — install, the public API of each entry, and examples.
- [docs/best-practices.md](docs/best-practices.md) — how the app uses it, recipes, recommended config, the build's rules, pitfalls and testing tips.

## Memory

Check `.agents/memory/` before working here (testing setup).
