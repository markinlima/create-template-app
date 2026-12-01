# Usage of `@shared/authorization`

## Install

Declare the workspace in the consumer's `package.json`:

```json
"dependencies": {
  "@shared/authorization": "workspace:*"
}
```

## Exports

| Import path                  | What it provides                                                                                                                                                                                 |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `@shared/authorization`      | `configureAbility()`, the factory that returns `defineAbilityFor`.                                                                                                                               |
| `@shared/authorization/core` | `AppAbility`, `AppAbilities`, `AppAction`, `AppSubject`, `appActions` (Zod schema), `createAppAbility`, `DefineAbilityForProps`, `definePermissions`, `examplePost` (Zod schema), `ExamplePost`. |

## Build the ability for a user

Create the factory once, at module level, then call `defineAbilityFor` per request or per render:

```ts
import { configureAbility } from "@shared/authorization";

export const { defineAbilityFor } = configureAbility();

const { can, cannot } = defineAbilityFor({ user });

can("read", "ExamplePost"); // boolean: can the user read posts in general
```

- `defineAbilityFor` takes `{ user }`, a `UserModel` from `@shared/routes/models`.
- `can` and `cannot` on the returned ability are already bound, so they can be destructured.

## Check a rule with conditions

For a rule that depends on the object's fields, wrap the object with `subject` from `@casl/ability`. This tags its type,
so the ability knows which rules apply:

```ts
import { subject } from "@casl/ability";
import { configureAbility } from "@shared/authorization";

const { defineAbilityFor } = configureAbility();

const post = { authorId: "user-1" };

defineAbilityFor({ user }).can("update", subject("ExamplePost", post));
```

Pass a plain string (`"ExamplePost"`) to ask about the type in general, and a tagged object to ask about one instance.

## Types for an app

```ts
import type { AppAbility, AppAction, AppSubject } from "@shared/authorization/core";

function assertAllowed(ability: AppAbility, action: AppAction, subject: AppSubject) {
  return ability.can(action, subject);
}
```

## Define the rules

`definePermissions` is the function that holds the rules. It receives the props and the CASL builder:

```ts
import { AbilityBuilder } from "@casl/ability";
import {
  createAppAbility,
  definePermissions,
  type AppAbility,
} from "@shared/authorization/core";

const builder = new AbilityBuilder<AppAbility>(createAppAbility);
definePermissions({ user }, builder);
const ability = builder.build();
```

Use `configureAbility` in apps. Call `definePermissions` directly only in tests or when you build a custom ability.

## Frontend

In React, do not call `ability.can` by hand to show or hide UI. Use the components and hooks of
[`@web/authorization`](../../../web/authorization/AGENTS.md), which wrap the same rules.
