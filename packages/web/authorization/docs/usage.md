# Authorization lib: usage

## Install

Declare the lib in the consuming workspace's `package.json`:

```json
"@web/authorization": "workspace:*"
```

Then run `bun install` at the repo root.

## Public API

Everything is exported from the package entry (`@web/authorization`).

| Export                 | Kind      | Purpose                                                                  |
| ---------------------- | --------- | ------------------------------------------------------------------------ |
| `AbilityProvider`      | component | Builds the ability from a user and provides it to the tree               |
| `AbilityProviderProps` | type      | Props of `AbilityProvider` (`user`, `children`)                          |
| `Can`                  | component | Renders its children only when the user may do the action                |
| `useAbility`           | hook      | Returns the ability of the nearest `AbilityProvider`; throws without one |
| `subject`              | function  | Tags an object with its subject type (re-export of CASL's `subject`)     |

### `AbilityProvider`

| Prop       | Type                             | Meaning                                                           |
| ---------- | -------------------------------- | ----------------------------------------------------------------- |
| `user`     | `UserModel \| null \| undefined` | The signed-in user. `null` or `undefined` gives an empty ability. |
| `children` | `ReactNode`                      | The tree that can read the ability.                               |

### `Can`

Props follow [`@casl/react`](https://casl.js.org/v6/en/package/casl-react):

| Prop          | Meaning                                                                                             |
| ------------- | --------------------------------------------------------------------------------------------------- |
| `I`           | The action to check, such as `"update"`.                                                            |
| `this`        | The object to check, built with `subject("ExamplePost", post)`. Use it for a rule with conditions.  |
| `a` / `an`    | The subject type only (no object). Matches when any rule for the type applies, ignoring conditions. |
| `field`       | Optional. A field of the subject the rule must allow.                                               |
| `not`         | `true` inverts the check: render when the user may NOT do the action.                               |
| `passThrough` | `true` renders the children always, and gives the result to a render function.                      |
| `children`    | A node, or a function that receives `{ isAllowed, ability, reason }`.                               |

### `useAbility`

Returns the `AppAbility` of the nearest provider. It has no arguments. Without an `AbilityProvider` above it, it throws
`AbilityContext is not provided`.

## Examples

### Mount the provider once, below the session

```tsx
import type { ReactNode } from "react";

import { AbilityProvider } from "@web/authorization";
import type { UserModel } from "@shared/routes/models";

export function PrivateLayout({ user, children }: { user: UserModel | null; children: ReactNode }) {
  return <AbilityProvider user={user}>{children}</AbilityProvider>;
}
```

`user` is the Better Auth user of the session. The app already has it; this lib does not fetch it.

### Show UI by permission

```tsx
import { Can, subject } from "@web/authorization";

<Can I="update" this={subject("ExamplePost", { authorId: post.authorId })}>
  <EditButton />
</Can>;
```

`ExamplePost` is an `EXAMPLE:` subject of the shared rules. Use the subjects your project defines.

### Show the fallback when the user may not

```tsx
<Can I="delete" this={subject("ExamplePost", post)} passThrough>
  {({ isAllowed }) => (isAllowed ? <DeleteButton /> : <UpgradeHint />)}
</Can>
```

### Check the ability in logic

```tsx
import { subject, useAbility } from "@web/authorization";

function useCanEdit(post: { authorId: string }) {
  const ability = useAbility();

  return ability.can("update", subject("ExamplePost", post));
}
```

Use `useAbility` for logic that is not markup, such as a route guard or a handler. For markup, use `Can`.
