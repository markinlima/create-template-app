# @web/update — AI Instructions

## What it is

The update check of a web app: it tells an open tab that a build other than the one it runs was published. Two entries:

- `@web/update` — `createUpdateChecker(options)`, the runtime that the browser bundles. It returns the hooks `useHasNewUpdate`,
  `useUpdateData` and `useUpdateState`, and `check()`. The app creates it once, in a file of its own; there is no provider.
- `@web/update/vite` — `updateChecker(options)`, a Vite plugin: it defines the build id as `import.meta.env.VITE_BUILD_ID`, writes the
  update file into the client build, and serves it in `vite dev`.

The notice the user sees is not here: it belongs to the app.

## Main technologies

- [Vite](https://vite.dev/) plugin API
- [Zustand](https://zustand.docs.pmnd.rs/) (the update state, a vanilla store read with `useStore`) and [Zod](https://zod.dev/) (the shape of the update file)
- React
- [`bun:test`](https://bun.com/docs/test/writing-tests) for tests
- TypeScript (strict)

## Useful scripts

Run from `packages/web/update`:

- `bun run test` — run the `bun test` suite (every `*.test.ts`)
- `bun run lint` — type-check plus Biome check; run it after every change
- `bun run ts:check` — TypeScript type-check only

## Rules for changing this lib

- **A failure is never an update.** Offline, a missing file, a non-JSON answer or a schema mismatch leave the state as it was.
- **The build id is a timestamp made once per Vite run.** Every build gets a new one, so the file and the code always agree. Don't tie the
  check to a version number: that belongs to the release.
- **The file is `{ ...content({ buildId }), buildId }`.** The app can add fields; `buildId` cannot be replaced.
- **The timer and the listeners run only while a hook is read**, counted by `watch`. Keep it that way.
- **The web server must send the file with `no-cache`.** The app does it for `version.json`.
- Dependencies: the libraries the project already uses; a new one is asked first, see
  [library-dependencies](../../../.agents/rules/web/libraries/library-dependencies.md).
- Structure: see [web-lib-structure](../../../.agents/rules/web/libraries/web-lib-structure.md).

## Docs

- [docs/overview.md](docs/overview.md) — the problem the lib solves, what it does not do, where it sits and its vocabulary.
- [docs/usage.md](docs/usage.md) — install, the public API of both entries, and examples.
- [docs/best-practices.md](docs/best-practices.md) — how the app uses it, recipes, recommended config, pitfalls, edge cases, open points and testing tips.

## Memory

Check `.agents/memory/` before working here (testing setup).
