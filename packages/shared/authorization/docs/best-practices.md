# Best practices for `@shared/authorization`

## Recipes from the apps

### Backend: ability per request

The backend builds the ability once per request, in a plugin, from the verified session user. Handlers then check the
ability with the assert helper of the backend, so a forbidden action becomes a 403:

- `apps/backend` builds the ability in a plugin derived from the session (`defineAbilityFor({ user: session.user })`).
- `assertCan({ ability, action, subject })` throws a 403 when `ability.cannot(action, subject)`.
- Handlers pass an object tagged with `subject("ExamplePost", post)` when the rule has conditions, and a plain string otherwise.

Look at the plugin and helper folders of `apps/backend/src/`, not at a specific file name.

### Web: the same rules in the UI

`@web/authorization` calls `configureAbility()` once and provides the ability to React. The UI asks through `<Can>`,
for example `<Can I="update" this={subject("ExamplePost", post)}>` around an edit button.

## Recommended configuration

- Call `configureAbility()` once per module, and export the `defineAbilityFor` it returns. Do not call it per request.
- Keep one set of roles and subjects for the whole project. Add them to `AppSubject` and `definePermissions` only.
- Keep the actions to the list in `appActions`. Add an action there only when it is a real new verb.

## Common mistakes

- **Duplicating the rules.** Do not write `if (user.role === "admin")` in an app. Ask the ability.
- **Asking the type for an instance.** `can("update", "ExamplePost")` answers "can the user update posts in general".
  For one post, wrap it with `subject("ExamplePost", post)`, or the conditions (such as `authorId`) are ignored.
- **Forgetting the unverified guard.** `definePermissions` returns early for an unverified e-mail. Keep that guard before
  any new rule, or unverified users get permissions.
- **Relying on a missing role.** An unknown role gets nothing. This is intended: do not add a default rule to "fix" it.
- **Rule order.** CASL reads the rules in order and later ones win. A `cannot` written after a `can` overrides it.
- **Inventing business rules.** The rules are business decisions. Ask the project owner before writing or changing one.

## Edge cases

- A user with `emailVerified: false` gets no permission at all, even with the `admin` role.
- `manage` stands for every action, and `all` for every subject. Granting `manage` on `all` gives full access.

## Testing

- Test each rule with `defineAbilityFor` and a plain user object, in `test/core`.
- Cover the unverified-user guard and the default (no role) case for every new role.
- Run the tests with the workspace's `test` script.
