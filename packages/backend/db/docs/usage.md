# Usage of `@backend/db`

## Install

An app or a backend package that imports it declares the workspace:

```json
"dependencies": {
  "@backend/db": "workspace:*"
}
```

## Import paths

| Import path            | What it contains                                                              |
| ---------------------- | ----------------------------------------------------------------------------- |
| `@backend/db`          | `db` (the client), `createDb`, and the type `Database`.                       |
| `@backend/db/schema`   | The tables `users`, `accounts`, `sessions`, `verifications`, and their types. |
| `@backend/db/migrator` | `runMigrations`, which applies the pending migrations.                        |

## Query the database

```ts
import { eq } from "drizzle-orm";

import { db } from "@backend/db";
import { users } from "@backend/db/schema";

const [user] = await db.select().from(users).where(eq(users.email, "user@example.com"));
```

The client loads its URL from `DATABASE_URL` when the module is imported. A process must have that variable set before
it imports the package.

For a script or a test that needs its own connection, call `createDb` with a URL:

```ts
import { createDb } from "@backend/db";

const database = createDb(process.env.DATABASE_URL);
```

`createDb` throws when no URL is given.

## Types of a table

Each table exports a row type and an insert type:

```ts
import type { User, UserInput } from "@backend/db/schema";

const insert: UserInput = { name: "Ana", email: "ana@example.com" };

function label(user: User) {
  return user.username ?? user.email;
}
```

`User` is the row read from the table, and `UserInput` the values accepted on insert (columns with a default can be left out).
The same pair exists for `Account`, `Session` and `Verification`, with the `Input` suffix.

## Apply the migrations

Before the app listens, when its flag is on:

```ts
import { runMigrations } from "@backend/db/migrator";

await runMigrations();
```

The migrator reads `drizzle/migrations` of this package.

## Scripts

Run them from the package, or through the app's scripts, which call them:

| Script     | What it does                                                                               |
| ---------- | ------------------------------------------------------------------------------------------ |
| `generate` | `drizzle-kit generate --name <name>`: writes a migration from the schema change.           |
| `migrate`  | `drizzle-kit migrate`: applies the pending migrations to `DATABASE_URL`.                   |
| `studio`   | `drizzle-kit studio`: opens the database browser.                                          |
| `lint`     | Type-check and Biome check; run after every change.                                        |
| `ts:check` | Runs `check` (Biome with `--write`). This package has no separate TypeScript check script. |
| `lint:fix` | Biome check with automatic fixes.                                                          |
| `check`    | Biome check with `--write`.                                                                |

The app exposes them as `db:generate`, `db:migrate` and `db:studio`.

## Add a column

1. Change the table in the schema folder.
2. Run the generation with a name: `bun run db:generate -- <name>` from the app, or `generate` here with the name.
3. Read the new SQL migration and the snapshot, and commit both.
4. Apply it with `db:migrate`, or set `RUN_MIGRATIONS` for the app's start.
