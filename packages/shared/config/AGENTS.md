# `@shared/config` – AI Instructions

## What it is

Shared, non-code tooling configuration for the monorepo. Today it only ships the base TypeScript config that workspaces extend.
It has no source code, no scripts and no tests.

## Main technologies

- **TypeScript** compiler options (JSON), **Bun** types

## Contributor rules

- Changing the base config affects every workspace that extends it: run `bun run ts:check` at the repo root afterwards.
- Per-workspace needs (JSX, path aliases, DOM libs, `types`) belong in the workspace's own tsconfig, not in the base.
- The web and mobile apps intentionally do not extend this package. Don't make them extend the base.
- This package has no lint or test scripts; Turborepo skips it for those tasks.

## Docs

- [docs/overview.md](docs/overview.md) — what the package is, what it does not do, its concepts.
- [docs/usage.md](docs/usage.md) — how to extend the base preset, the exports and the options it sets.
- [docs/best-practices.md](docs/best-practices.md) — recipes from the workspaces, pitfalls and testing tips.
