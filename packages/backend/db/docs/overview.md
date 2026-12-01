# Overview of `@backend/db`

## What it is

`@backend/db` is the database package of the backend: the Drizzle schema of the tables, the database client, and the
migrations that create and change the tables in PostgreSQL. It has no HTTP code and no business rules.

## The problem it solves

The schema, the client and the migrations must match each other. Keeping them in one package means the backend app, the
authentication library and any worker read and write the same tables, and a schema change ships with its migration.

## What it does not do

- It does not hold the business rules. Those live in the apps and in the other backend packages.
- It does not map rows to API models. The backend maps a row to a model with its mappers, so an internal column never reaches the contract (see [`@shared/routes`](../../../shared/routes/AGENTS.md)).
- It does not run the app. The app calls `runMigrations` before it listens, when its `RUN_MIGRATIONS` flag is on.
- It has no test suite of its own. The backend's end-to-end tests run against the migrated database.

## Where it sits

| Aspect         | Value                                                                                                           |
| -------------- | --------------------------------------------------------------------------------------------------------------- |
| Scope          | `@backend/*`: server-only. It may import `@shared/*` and other `@backend/*` packages, never `@web/*`            |
| Who imports it | `apps/backend` (the client, the tables for the authentication library and the routes, the migrator)             |
| Depends on     | `drizzle-orm` (runtime); `drizzle-kit` (development, for generation and migrations); `@types/bun`, `typescript` |

## Main concepts

| Term                  | Meaning                                                                                                                                                                   |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Table                 | A PostgreSQL table defined in TypeScript, in the schema folder. Columns are `snake_case` in the database.                                                                 |
| Client                | The Drizzle instance over Bun's native SQL driver. It reads `DATABASE_URL` when the module loads.                                                                         |
| Migration             | A SQL file under `drizzle/migrations`, generated from a schema change. It is applied once, in order.                                                                      |
| Snapshot              | The `snapshot.json` next to each migration: the schema after that migration. Drizzle uses it to compute the next one.                                                     |
| Generation            | Compares the schema to the last snapshot and writes a new migration. It does not touch the database.                                                                      |
| Migrator              | Applies the migrations that the database does not have yet.                                                                                                               |
| Authentication tables | `users`, `accounts`, `sessions` and `verifications`, the tables of the authentication library (Better Auth), with its plural names and its `username` and `role` columns. |
