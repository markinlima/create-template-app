# Overview of `@shared/config`

## What it is

`@shared/config` holds the shared, non-code tooling configuration of the monorepo. Today it ships one file: the base
TypeScript configuration that workspaces extend. It has no source code, no scripts and no tests.

## The problem it solves

Every workspace that uses TypeScript needs the same strict compiler options. Keeping them in one preset means a change
of the rules is made once, and every extending workspace follows it.

## What it does not do

- It does not hold the options of a single workspace. JSX, path aliases, DOM libraries and `types` belong in the
  workspace's own `tsconfig.json`.
- It is not used by every app. The web and mobile apps keep their own, distinct TypeScript configuration, on purpose.
- It does not run any task. It has no `lint`, `test` or `ts:check` script, and Turborepo skips it for those tasks.

## Where it sits

| Aspect         | Value                                                                                                |
| -------------- | ---------------------------------------------------------------------------------------------------- |
| Scope          | `@shared/*`: a leaf package with no internal imports                                                 |
| Who imports it | Workspaces that extend the base config from their `tsconfig.json` (see the usage guide)              |
| Depends on     | Nothing inside the monorepo. Peer: `typescript`, devDependency: `@types/bun` (both from the catalog) |

## Main concepts

| Term        | Meaning                                                                                                 |
| ----------- | ------------------------------------------------------------------------------------------------------- |
| Preset      | A JSON file in the `typescript` folder, exported by its path (`@shared/config/typescript/<name>.json`). |
| Base preset | `typescript/base.json`, the preset that workspaces extend.                                              |
| Extending   | A workspace's `tsconfig.json` names a preset in `extends`, and adds its own options.                    |
