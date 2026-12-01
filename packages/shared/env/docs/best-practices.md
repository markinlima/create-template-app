# Best practices for `@shared/env`

## Recipes from the apps

- **Backend.** `apps/backend` parses `backendEnvSchema` once in its env module, and the rest of the code imports the result.
  Bun loads the `.env` files itself; the schema only reads `process.env`.
- **Web, browser.** `apps/web` parses `clientEnvSchema` in its client env module, with `import.meta.env` plus the
  `VITE_BUILD_ID` that the update checker defines as a literal at build time (it is not in the spread).
- **Web, server.** The server bundle gets its public values from the build, through `serverEnvSchema`. The few values that
  change per environment are read from `process.env` when the server starts.
- **Web, build.** `vite.config.ts` parses `buildEnvSchema` and `serverEnvSchema` from the loaded env files, and copies the
  public values into the server bundle.

## Recommended configuration

- **Declare each variable once**, in the schema of the concern it belongs to. For the web app, add it to `webEnvSource`.
- **Pick only what the runtime reads.** A worker should not be forced to define unrelated variables. Use a concern
  (`databaseEnvSchema`) instead of the whole backend schema when that is enough.
- **Use the defaults for optional values.** Declare flags as `z.boolean()` and use `.default(...)`. Do not use `z.coerce.boolean()`:
  `"false"` would become `true`.
- **Make integrations optional.** Sentry and Umami are `.optional()`, so a local run without them still starts.

## Adding a variable

1. Add it to the schema of its concern (or create a concern and export it from the folder's `index.ts`).
2. In the web app, add a `VITE_` variable to **both** the client and the server picks by hand. The unit tests fail when the two
   picks differ from the source, or when a build-only variable leaks into a pick.
3. Update `.env.example` (and `.env.test` when tests need it) of every app that consumes the schema. Never read a real `.env`.
4. Run `bun run lint` in this package and `ts:check` in the consuming apps.

## Common mistakes

- **Adding a `VITE_` variable only to the source.** It then does not reach the browser or the server bundle.
- **Using `z.coerce` for flags or numbers at the wrong place.** The format step already converts `"true"` and `"false"`.
  Coerce only where the format step does not reach (for example `PORT`, which uses `z.coerce.number()`).
- **Expecting a secret in a `VITE_` variable.** Vite exposes every `VITE_` value to the browser. Secrets, such as
  `SENTRY_AUTH_TOKEN`, must stay build-only.
- **Treating a blank value as set.** Whitespace-only and empty values become `undefined` before the schema runs, so a required
  variable with a blank value fails.

## Edge cases

- `nodeEnv()` defaults `NODE_ENV` to `production`. It accepts any string, so an unexpected value does not fail.
- The schemas throw when parsed. Parse at startup, not on each request, so a missing variable stops the process early.
- `CORS_ORIGIN` is a comma-separated list of URLs; at least one is required.

## Testing tips

- Build inputs from the minimal valid environments in the test fixtures, then spread and override one variable.
- Use the `failedKeys` helper of the tests to assert which variable failed. It returns the sorted list of failed paths.
- Cover, for each new variable: required or optional, format (URL, email, enum), default, conversion, and any rule that
  depends on the environment.
- Tests are `*.unit.spec.ts` files, one per schema, run with the workspace's `test` script.
