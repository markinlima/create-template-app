# Best practices for `@shared/config`

## Recipes from the workspaces

- The four `@shared/*` packages that have a TypeScript project extend the base preset and add only `types`:
  `@shared/authorization`, `@shared/env`, `@shared/internationalization` and `@shared/utils`. Follow the same shape in a new package.
- The `types` entry is the one option every extending workspace sets in practice, for the Bun types (`["@types/bun"]`).
- The backend database package (`@backend/db`) and the backend app define their own options instead of extending the base.
  Do not treat them as a model of the base preset.

## Recommended configuration

- Extend the base preset and keep the workspace's options short: only what the workspace really needs.
- Keep the preset free of per-workspace needs (JSX, path aliases, DOM libraries). Put them in the workspace.
- For a new preset, add a JSON file in the `typescript` folder. It is exported by the wildcard without any change to `package.json`.

## Common mistakes

- **Changing the base preset without a check.** It affects every extending workspace. Run `bun run ts:check` from the
  repo root after any change.
- **Making the web or mobile app extend the base.** They have their own configuration on purpose. Do not change that.
- **Expecting the preset to run tasks.** It has no scripts. Lint and type-check run in the workspaces that consume it.
- **Enabling `noUnusedLocals` here.** The base sets it to `false`; a workspace that wants it on sets it in its own file.

## Edge cases

- `extends` requires the package to be declared as a `workspace:*` dependency. Without it, the path does not resolve
  when the workspace is installed or built on its own.
- A workspace that overrides an option of the base (for example `strict`) changes its own checks only.

## Testing tips

- The package has no tests. Check a change through the type-check of every workspace that extends it:
  `bun run ts:check` from the repo root, or `turbo run ts:check` filtered to those packages.
