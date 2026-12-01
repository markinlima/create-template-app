# Best practices for `@backend/db`

## Recipes from the backend

- **Read the tables through the schema entry.** The backend imports the tables from `@backend/db/schema` and the client from
  `@backend/db`. Keep to those two entries.
- **Let the authentication library own its tables.** Its adapter receives the client and the schema, with plural table names.
  Change the authentication tables through this package and the migrations, not in the app.
- **Apply migrations at start.** The backend runs `runMigrations` before it listens, when `RUN_MIGRATIONS` is on. The
  `db:migrate` script applies the same migrations from the command line.
- **Keep the schema the source of truth.** Every table is declared in TypeScript; the SQL migrations are generated from it.

## Recommended configuration

- **Use Postgres 18.** The primary keys use `uuidv7()`, which the schema relies on. The compose file of the project runs `postgres:18`.
- **Keep `snake_case` naming.** The tables use the `snakeCase` helper, so the TypeScript names are camelCase and the columns are snake_case.
- **Index the columns you filter by.** The tables index the foreign keys (`user_id`) and the names and identifiers that are searched.
- **Name each migration** with what it changes (`add_user_bio`), so the migrations folder reads as a history.

## Adding or changing a table

1. Change the table in the schema folder. Export its types next to it.
2. Generate the migration with a name, and check the SQL it writes.
3. Commit the migration and its snapshot in the same change.
4. Run the backend's end-to-end tests, which need the migrated database.

## Common mistakes

- **Editing an applied migration.** A migration that has run on any database must not change. Write a new one.
- **Changing the schema without generating.** The migrations are the real history; a schema edit without a migration makes the app and the database disagree.
- **Forgetting the `DATABASE_URL` before the import.** The client reads it when the module loads. Without it, the import fails with `DATABASE_URL is not defined.`
- **Using the placeholder URL.** The Drizzle config has a placeholder fallback URL (marked `FIXME`). Set `DATABASE_URL` in the environment instead.
- **Deleting a parent row by hand.** The foreign keys of the authentication tables cascade: deleting a user removes its accounts and sessions.
- **Exposing a column.** A row goes to the API only through a model; do not return the row as it is.

## Edge cases

- `createDb` throws when no URL is set. The exported `db` is created at import time with the environment's URL.
- Generation compares the schema to the last snapshot, so a migration is only written for a real change to the schema.
- The `updated_at` columns update themselves on each write through the ORM. A raw SQL update does not change them.

## Testing tips

- The package has no tests. Test the data behavior through the backend's end-to-end tests, against a migrated database
  from the test environment file.
- Create the rows each test needs; do not depend on the order of the other tests.
- Run `bun run db:migrate` against the test database before the end-to-end run.
