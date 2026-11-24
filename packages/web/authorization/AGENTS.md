# @web/authorization — AI Instructions

## What it is

The React side of [`@shared/authorization`](../../shared/authorization/AGENTS.md): it turns the CASL ability of the signed-in user into
a provider, a component and a hook, with [`@casl/react`](https://casl.js.org/v6/en/package/casl-react). The rules themselves stay in
`@shared/authorization`; this lib only reads them.

## Exports (`@web/authorization`)

- `AbilityProvider` — `<AbilityProvider user={user}>`: builds the ability from the Better Auth user (`UserModel`); with no user the
  ability is empty. Mount it once, below the session.
- `Can` — `<Can I="update" this={subject("ExamplePost", post)}>…</Can>`: renders the children only when the user may. **The one way to show
  or hide UI by permission.** Also accepts `not`, `passThrough` and a render function.
- `useAbility` — the ability, for logic that is not markup (a handler, a route guard).
- `subject` — re-export of CASL's helper that tags an object with its type, so a rule with conditions can be checked.

## Rules

- **Never check a role by hand** (`user.role === "admin"`) to show UI. Use `<Can>`; add the rule to `@shared/authorization`.
- Never build an ability in the app: use `AbilityProvider`.
- Types come from `@shared/authorization/core` (`AppAbility`): a new subject or action there is typed here with no change.

## Useful scripts

Run from `packages/web/authorization`: `bun run lint` (type-check plus Biome, after every change), `bun run test` (`bun test`).

## Memory

Check `.agents/memory/` before working here (testing setup).
