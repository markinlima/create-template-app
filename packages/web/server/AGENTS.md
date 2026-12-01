# @web/server — AI Instructions

## What it is

The web server of a web app, as a library: a small Bun server built with [Nitro](https://nitro.build) that serves the static build of a
SPA (files, compression, cache and security headers, the SPA fallback) and answers the pages whose tags come from data. The logic is here;
what changes from app to app is the config and the routes.

## Entries

- `@web/server/vite` — `webServer({ nitro, env })`: Nitro with the server's defaults, then the web server plugin. `webServerModule()` is
  the plugin alone, for an app that keeps its own `nitro()`.
- `@web/server/config` — `defineWebServer` and `getServerEnv`, for the app's config and its `server/` code. Its own entry on purpose: the
  main entry reads that config, so a config that imported it would make the two import each other.
- `@web/server` — what the app imports in its `server/` folder: `defineWebServer`, `defineHeadRoute` and `getShell`.

## Main technologies

- [Nitro](https://nitro.build) 3 (handlers, plugins, modules and virtual modules), on the Bun preset
- [`@web/seo/head`](../seo/AGENTS.md) for the tags (`injectHead`, `buildMeta`) and [Zod](https://zod.dev/) for the params and the API answers
- [`bun:test`](https://bun.com/docs/test/writing-tests) for tests; TypeScript (strict)

## Useful scripts

Run from `packages/web/server`:

- `bun run test` — run the `bun test` suite (every `*.test.ts`)
- `bun run lint` — type-check plus Biome check; run it after every change
- `bun run ts:check` — TypeScript type-check only

## Rules for changing this lib

- **Don't import `lib/` from a test**: it needs the Nitro bundle (the virtual module). Test the function in `utils/` that it calls.
- **Don't set headers on every request through `res.headers`**: h3 then rebuilds every response. Errors use `res.errHeaders`.
- **Don't read the build from disk on a request**: add the file to what `loadPublicFiles` reads at start.
- **Don't compress at run time**: the copies are made at build.
- **Handlers and plugins only call functions**; the logic is in `utils/`.
- Dependencies: the libraries the project already uses; a new one is asked first, see
  [library-dependencies](../../../.agents/rules/web/libraries/library-dependencies.md).
- Structure: see [web-lib-structure](../../../.agents/rules/web/libraries/web-lib-structure.md).

## Docs

- [docs/overview.md](docs/overview.md) — what the server does and does not do, where it sits, and its vocabulary.
- [docs/usage.md](docs/usage.md) — install, the public API of each entry, the config and `defineHeadRoute`, and examples.
- [docs/best-practices.md](docs/best-practices.md) — how the app uses it, cache and security recipes, pitfalls, edge cases, open points and testing tips.

## Memory

Check `.agents/memory/` before working here (testing setup).
