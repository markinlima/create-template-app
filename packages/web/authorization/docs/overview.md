# Authorization lib: overview

`@web/authorization` is the React side of permissions. It takes the CASL ability of the signed-in user and gives it to the component
tree, so a component can show or hide UI by permission.

## The problem it solves

- The rules ("who can do what") must be written once, for the backend and the web. They live in
  [`@shared/authorization`](../../../shared/authorization/AGENTS.md).
- A React tree needs the ability of the current user, built once and shared, with no role checks spread over the components.
- UI must be hidden by the same rule the server enforces, so the two never disagree.

## What it does

- Builds the ability from the signed-in user and provides it to the tree (`AbilityProvider`).
- Renders children only when the user may do an action (`Can`).
- Gives the ability to logic that is not markup (`useAbility`).
- Re-exports CASL's `subject` helper, which tags an object with its type so a rule with conditions can be checked.

## What it does NOT do

- It does not define permission rules. Rules live in `@shared/authorization`, and are business decisions that need the project's owner.
- It does not check permissions on the server. The backend asks `@shared/authorization` in its own handlers.
- It does not read the session or log the user in. The app passes the user it already has.
- It does not check a role by hand. A component that needs to show UI asks the ability.

## Where it sits

| Aspect      | Value                                                                                              |
| ----------- | -------------------------------------------------------------------------------------------------- |
| Scope       | `packages/web/*`: a frontend-only lib                                                              |
| Imported by | `apps/web` (the `/app` route and the pages under it)                                               |
| Depends on  | `@shared/authorization` (the rules), `@shared/routes` (the `UserModel` type), `@casl/react`, React |
| Runtime     | The browser, with React. Tests render with `renderToStaticMarkup`                                  |

## Vocabulary

- **Ability**: the object CASL builds for one user. It answers "may this user do this action on this subject?".
- **Action**: what a user does (`read`, `create`, `update`, `delete`, `manage`), as defined by `@shared/authorization`.
- **Subject**: the kind of object (a type name such as `ExamplePost`), optionally with the data a condition checks.
- **Condition**: a rule that applies only when the subject's fields match, for example `{ authorId: user.id }`.
- **Unverified user**: a user whose e-mail is not verified gets an empty ability. The shared rules return early for them.
