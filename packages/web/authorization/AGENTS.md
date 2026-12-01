# @web/authorization — AI Instructions

## What it is

The React side of [`@shared/authorization`](../../shared/authorization/AGENTS.md): a provider, a `Can` component and a hook that read the
CASL ability of the signed-in user, with [`@casl/react`](https://casl.js.org/v6/en/package/casl-react). The rules stay in `@shared/authorization`.

## Main technologies

- TypeScript (strict), React
- [`@casl/react`](https://casl.js.org/v6/en/package/casl-react) and `@casl/ability`
- [`bun:test`](https://bun.com/docs/test/writing-tests) with `renderToStaticMarkup` for tests

## Useful scripts

Run from `packages/web/authorization`:

- `bun run lint` — type-check plus Biome check; run it after every change
- `bun run lint:fix` — Biome check with auto-fix
- `bun run ts:check` — TypeScript type-check only
- `bun run test` — run the `bun test` suite

## Rules for changing this lib

- **Never check a role by hand** (`user.role === "admin"`) to show UI. Use `<Can>`, and add the rule to `@shared/authorization`.
- Never build an ability in an app: mount `AbilityProvider`.
- Never decide permission rules here or in the app. They are business rules: ask the user first.
- Types come from `@shared/authorization/core` (`AppAbility`): a new subject or action there is typed here with no change.

## Docs

- [docs/overview.md](docs/overview.md) — what the lib is, what it does not do, where it sits and its vocabulary.
- [docs/usage.md](docs/usage.md) — install, the exports (`AbilityProvider`, `Can`, `useAbility`, `subject`) and examples.
- [docs/best-practices.md](docs/best-practices.md) — how the apps mount and use it, recipes, pitfalls, edge cases and testing tips.

## Memory

Check `.agents/memory/` before working here (testing setup).
