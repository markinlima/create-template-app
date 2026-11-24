# `@shared/authorization` – AI Instructions

## What it is

The place where "who can do what" is defined for the monorepo, with
[CASL](https://casl.js.org). It builds an ability from a user and exposes
`defineAbilityFor`. It ships a small **example** (`EXAMPLE:` marker): the
`admin` and `user` roles and an `ExamplePost` subject. Replace them with the
project's own roles and subjects, after asking the user.

## Main technologies

- **CASL** (`@casl/ability`, Mongo-style conditions)
- **Zod** (the actions and subject shapes are Zod schemas; types are inferred)
- **TypeScript** (strict), **Bun** test runner

## Useful scripts

Run from inside `packages/shared/authorization`.

| Script       | What it does                                            |
| ------------ | ------------------------------------------------------- |
| `lint`       | Type-check + Biome check; run after every change        |
| `ts:check`   | `bun check`                                             |
| `lint:fix`   | Biome check with automatic fixes                        |
| `test`       | Unit tests (via the shared `@shared/utils/test` script) |
| `test:watch` | Unit tests in watch mode                                |

## Exports

| Import path                  | What it provides                                                                                                                              |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `@shared/authorization`      | `configureAbility()` factory                                                                                                                  |
| `@shared/authorization/core` | `AppAbility`, `AppAbilities`, `AppAction`, `AppSubject`, `appActions` (Zod), `createAppAbility`, `DefineAbilityForProps`, `definePermissions` |

## How it is used

```ts
import { configureAbility } from "@shared/authorization";
export const { defineAbilityFor } = configureAbility();

const { can } = defineAbilityFor({ user });
```

- `defineAbilityFor` takes `{ user }` (`UserModel` from `@shared/routes/models`).
- `can`/`cannot` on the returned ability are pre-bound, so they can be destructured.

## Structure (`src/`)

- `core` — the ability type (`MongoAbility<AppAbilities>`), the Zod schema of
  the actions, the subject types, and `definePermissions`, which holds the rules.
- `index.ts` — `configureAbility()`.

## Rule semantics (from `definePermissions`)

- A user with an unverified e-mail gets no permissions (early return).
- The rules are chosen by `user.role` (a string). A role with no rule, such as
  an unknown one, gets nothing: nothing is granted by default.
- EXAMPLE: `admin` manages everything; `user` reads and creates `ExamplePost`
  and updates or deletes only the ones whose `authorId` is the user's id.

## Adding permissions

1. Add the subject to `AppSubject` in `core/abilities.ts`: a string type, or
   `Shape & ForcedSubject<"Type">` for an object carrying the fields the rules
   condition on (declare the shape as a Zod schema and infer its type).
2. Add the `can`/`cannot` rules in `definePermissions`, in order: later rules win in CASL.
3. Add a unit test in `test/core` for each rule and for the unverified-user guard.

## Rules and gotchas

- **Never decide permission rules on your own.** They are business rules:
  ask the user before writing them.
- Do not duplicate permission logic in apps: call the ability from the app.
- To check a rule that has conditions, wrap the object with
  `subject("Type", object)` from `@casl/ability`; this tags the typename, so no
  `detectSubjectType` is needed. A string subject (`can("read", "ExamplePost")`)
  asks "can the user read posts in general".
- **Frontend: never call `ability.can` by hand to show or hide UI.** Use the
  `<Can>` component from the React binding (see "Frontend" below).

## Frontend

The React binding (`<Can>`, the ability provider and `useAbility`) lives in a
`packages/web/*` lib, so this package stays free of React:
[`@web/authorization`](../../web/authorization/AGENTS.md). In a React app,
mount `AbilityProvider` once with the session user and use `<Can>`.

## Testing

- Unit tests live in `test/core`, run with Bun (`bun run test`).
- `define-permissions.unit.spec.ts` covers the unverified-user guard and the
  empty default; `example-permissions.unit.spec.ts` covers the example roles.
