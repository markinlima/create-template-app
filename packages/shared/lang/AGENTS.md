# @shared/lang — AI Instructions

## What it is

The languages every app of the repo supports, defined once, and the tool that turns an app's texts into typed code. It holds
**no texts**: each app writes its own, as a TypeScript object, in its own `modules/lang`.

## Main technologies

- **Paraglide** (`@inlang/paraglide-js`, the compiler and Vite plugin), **TypeScript** (strict), **Bun** test runner
- The message plugin is pinned here (`@inlang/plugin-message-format`): the build never loads code from the network

## Useful scripts

Run from `packages/shared/lang`: `bun run test` and `bun run lint`.

## Contributor rules

- **Never put an app's texts here.** They live in the app, next to the code that shows them.
- Changing `locales` is a decision for the user: it makes every app translate something. Ask before changing it.
- Keys are `snake_case`, grouped by a prefix that names the area. The base locale is `en`: its keys define the keys of every locale, and it is the fallback of the browser and of the API. User-facing texts still need a pt-BR version.
- Keep the `./node` entry for scripts and tests only: it writes files and runs the compiler.

## Docs

- [docs/overview.md](docs/overview.md) — what the package is, what it does not do, its concepts.
- [docs/usage.md](docs/usage.md) — install, exports, how an app describes, generates and compiles its messages.
- [docs/best-practices.md](docs/best-practices.md) — recipes from the web app, adding keys and locales, pitfalls and testing.
