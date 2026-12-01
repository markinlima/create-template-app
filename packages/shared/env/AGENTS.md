# `@shared/env` – AI Instructions

## What it is

Zod schemas that describe and validate the environment variables of each runtime (backend and web). It exports **schemas
only**: each consumer parses its own environment.

## Main technologies

- **Zod** (v4 API: `z.url()`, `z.email()`), **TypeScript** (strict)
- Helpers from `@shared/utils` (string sanitizers)

## Useful scripts

Run from inside `packages/shared/env`.

| Script       | What it does                                                              |
| ------------ | ------------------------------------------------------------------------- |
| `lint`       | Type-check + Biome check; run after every change                          |
| `ts:check`   | `bun check`                                                               |
| `lint:fix`   | Biome check with automatic fixes                                          |
| `test`       | Unit tests (via the shared `@shared/utils/test` script); also `test:unit` |
| `test:watch` | Unit tests in watch mode                                                  |

## Contributor rules

- Keep each schema to what its runtime really reads, so a worker is not forced to define unrelated variables.
- Wrap each schema that a consumer parses with `z.preprocess(formatEnvVariables, schema)`. Declare flags as `z.boolean()`,
  not `coerce`, and rely on `.default(...)`.
- In the web app, a new `VITE_` variable goes into the source **and** into both the client and server picks by hand. A test fails
  if they differ.
- Never read real `.env` files. Update `.env.example` (and `.env.test`) of every consuming workspace when a variable is added.
- Run `bun run lint` here and `ts:check` in the consuming workspaces after a change.

## Docs

- [docs/overview.md](docs/overview.md) — what the package is, what it does not do, its concepts.
- [docs/usage.md](docs/usage.md) — the import paths, how apps parse each schema, the web variables and the format helper.
- [docs/best-practices.md](docs/best-practices.md) — recipes from the apps, adding a variable, pitfalls, edge cases and testing.
