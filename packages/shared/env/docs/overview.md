# Overview of `@shared/env`

## What it is

`@shared/env` holds the Zod schemas that describe and validate the environment variables of each runtime: the backend and
the web app. It exports **schemas only**. Each consumer parses its own environment (`process.env` in the backend,
`import.meta.env` and the loaded `.env` files in the web app) in a small module of its own.

## The problem it solves

Each app needs its variables checked at startup, with the same rules everywhere: URLs are URLs, flags are booleans, blank
values count as not set. One package holds those rules, so the apps do not repeat them and a variable is described in one place.

## What it does not do

- It does not read the environment. It never touches `process.env` or `import.meta.env` itself.
- It does not hold values. Real values come from the environment of each run; `.env.example` and `.env.test` show the names.
- It does not cover mobile. The mobile app does not use this package.

## Where it sits

| Aspect         | Value                                                                                             |
| -------------- | ------------------------------------------------------------------------------------------------- |
| Scope          | `@shared/*`: usable by every runtime, including the frontends                                     |
| Who imports it | `apps/backend` (`src/env.ts`) and `apps/web` (the client env, the server env and the Vite config) |
| Depends on     | `@shared/config` (TypeScript), `@shared/utils` (string helpers, `formatEnvVariables`), Zod        |

## Main concepts

| Term                    | Meaning                                                                                                                     |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Schema                  | A Zod schema for one set of variables, for example the database or the backend variables.                                   |
| Concern                 | A group of variables used together, such as the database or S3 storage. Schemas are composed from concerns.                 |
| Format step             | `formatEnvVariables`: trims strings, turns empty strings into `undefined`, and converts `"true"` and `"false"` to booleans. |
| Source (`webEnvSource`) | The one schema that lists every web variable. Build, client and server schemas are derived from it.                         |
| Profile                 | A schema that picks the variables one runtime may read: the build profile, the client, the server.                          |
| `VITE_` prefix          | In the web app, the variables that reach the browser and the server bundle. Others are build-only.                          |
