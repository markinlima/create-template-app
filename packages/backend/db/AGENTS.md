# `@backend/db` – AI Instructions

## What it is

The database package of the backend: the Drizzle schema of the tables, the database client and the migrations of PostgreSQL.
It has no HTTP code and no business rules. The authentication library's tables live here too.

## Main technologies

- **Drizzle ORM** (`drizzle-orm`, the Bun SQL driver), **drizzle-kit** (generation and migrations)
- **PostgreSQL 18** (the primary keys use `uuidv7()`), **TypeScript** (strict), **Biome**

## Useful scripts

Run from inside `packages/backend/db`, or through the app's `db:*` scripts.

| Script     | What it does                                          |
| ---------- | ----------------------------------------------------- |
| `generate` | `drizzle-kit generate --name`: writes a migration     |
| `migrate`  | `drizzle-kit migrate`: applies the pending migrations |
| `studio`   | `drizzle-kit studio`: opens the database browser      |
| `lint`     | Type-check + Biome check; run after every change      |
| `ts:check` | `bun check` (Biome with `--write`)                    |
| `lint:fix` | Biome check with automatic fixes                      |

## Contributor rules

- **Never edit an applied migration.** Write a new one. A migration is part of the history of every database.
- Generate a migration after each schema change, and commit the SQL and its snapshot together.
- Keep the schema in TypeScript the source of truth; do not change a table only in SQL.
- Read the client's `DATABASE_URL` only through the environment. Do not read real `.env` files.
- Keep the package server-only: it may import `@shared/*` and `@backend/*`, never `@web/*`.

## Docs

- [docs/overview.md](docs/overview.md) — what the package is, what it does not do, where it sits and its concepts.
- [docs/usage.md](docs/usage.md) — import paths, querying, types, running the migrations and the scripts.
- [docs/best-practices.md](docs/best-practices.md) — recipes from the backend, adding a table, pitfalls and testing tips.
