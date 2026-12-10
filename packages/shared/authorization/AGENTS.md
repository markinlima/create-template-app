# `@shared/authorization` – AI Instructions

## What it is

The place where "who can do what" is defined for the monorepo, with [CASL](https://casl.js.org). It builds an ability from a
user and exposes `defineAbilityFor`. It ships a small **example** (`EXAMPLE:` marker): the `admin`, `manager` and `user` roles, the `LegalDocument` and `Alert`
subjects (a manager keeps the legal documents and the alerts; only an admin deletes them) and an `ExamplePost` subject.

## Main technologies

- **CASL** (`@casl/ability`, Mongo-style conditions)
- **Zod** (the actions and subject shapes are Zod schemas; types are inferred)
- **TypeScript** (strict), **Bun** test runner

## Useful scripts

Run from inside `packages/shared/authorization`.

| Script       | What it does                                            |
| ------------ | ------------------------------------------------------- |
| `lint`       | Type-check + Biome check; run after every change        |
| `ts:check`   | `bun check`                                             |
| `lint:fix`   | Biome check with automatic fixes                        |
| `test`       | Unit tests (via the shared `@shared/utils/test` script) |
| `test:watch` | Unit tests in watch mode                                |

## Contributor rules

- **Never decide permission rules on your own.** They are business rules: ask the user before writing them.
- Do not duplicate permission logic in apps: call the ability from the app.
- **Frontend: never call `ability.can` by hand to show or hide UI.** Use `<Can>` from `@web/authorization`.
- To add a subject or a rule, follow the steps in the docs, and add a unit test in `test/core` for each rule and for the
  unverified-user guard.

## Docs

- [docs/overview.md](docs/overview.md) — what the lib is, what it does not do, its concepts.
- [docs/usage.md](docs/usage.md) — install, the exports, how to build and check an ability.
- [docs/best-practices.md](docs/best-practices.md) — recipes from the apps, pitfalls, edge cases and testing.
