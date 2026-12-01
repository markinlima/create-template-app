# `@shared/utils` – AI Instructions

## What it is

Small, generic, domain-free helpers shared by every app, worker and package: array and string utilities, Zod preprocessing
helpers, mention parsing, image-size math, type-level helpers, and the test-support entry (test-script runner, `waitFor`).

## Main technologies

- **TypeScript** (strict), **Zod 4**, **Bun** (including `bun test`), **Biome**.

## Useful scripts

Run from inside `packages/shared/utils`:

| Script               | What it does                                                |
| -------------------- | ----------------------------------------------------------- |
| `test` / `test:unit` | Run unit tests (`*.unit.spec.*`) via the test script runner |
| `test:watch`         | Unit tests in watch mode                                    |
| `lint`               | Type-check + Biome check; run after every change            |
| `ts:check`           | `bun check`                                                 |
| `lint:fix`           | Biome check with automatic fixes                            |

## Contributor rules

- Helpers stay generic: no domain knowledge and no workspace dependencies beyond `@shared/config`.
- Anything exported from the main entry must run in the browser, React Native and Bun. Node or Bun-only code (the test runner)
  stays under the `test` entry.
- One helper per file, kebab-case, re-exported from the folder barrel. Follow the repo parameter rules.
- Import the `test` entry only from test files and test scripts.
- `waitFor` resolves on the first call that does not throw, even with a falsy value. Pass `conditional: true` for a truthy value.

## Docs

- [docs/overview.md](docs/overview.md) — what the package is, what it does not do, its entries and concepts.
- [docs/usage.md](docs/usage.md) — the helpers by area, with examples, and the test helpers.
- [docs/best-practices.md](docs/best-practices.md) — recipes from the workspaces, pitfalls, edge cases and testing tips.
