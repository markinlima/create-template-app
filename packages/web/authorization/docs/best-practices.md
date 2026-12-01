# Authorization lib: best practices

## How the apps use it

`apps/web` mounts one `AbilityProvider` in the layout of the private area (`/app`), with the user of the session. Pages below it
show or hide actions with `Can`. The web app does not call the ability by hand.

The backend uses the same rules through `@shared/authorization`, so an action hidden here is also refused by the server.

## Recipes

### One provider, mounted below the session

Mount `AbilityProvider` once, in the layout that already has the session. Do not mount it per page: the ability is built once per
user, and `useMemo` keeps it stable while the user does not change.

### Show or hide UI with `Can`

```tsx
<Can I="update" this={subject("ExamplePost", post)}>
  <EditButton />
</Can>
```

- Put the subject in `this` with `subject` when a rule has conditions, so the check sees the object's fields.
- Use `a` only for a check on the type alone, such as `a="ExamplePost"`. It ignores conditions, so it is true when any rule for the type applies.

### Use `useAbility` for logic

Read the ability in a handler or a guard when the decision is not about markup, and keep the same check the UI uses.

### Add a permission in the shared package, not here

When a page needs a new permission, add it to `@shared/authorization`, then use it with `Can`. Do not add a role check to a component.

## Recommended configuration

This lib has no configuration. Its only setting is the `user` passed to `AbilityProvider`. Pass the session user as it is, and
`null` when there is no session.

## Common mistakes

- **Checking the role in a component.** `user.role === "admin"` in a component bypasses the shared rules, and the backend does not
  follow it. Use `<Can>`.
- **Using `Can` or `useAbility` outside an `AbilityProvider`.** They read the nearest provider and throw `AbilityContext is not provided` when
  there is none. Mount the provider above the page.
- **Calling `ability.can` by hand to show UI.** Use `Can`. Calling it in a handler is fine.
- **Checking only the type of a rule with a condition.** `a="ExamplePost"` is true when any rule for the type applies, even if the
  condition (`{ authorId: user.id }`) would fail. Pass `this={subject("ExamplePost", post)}` so the condition is checked.
- **Expecting a user with an unverified e-mail to have permissions.** The shared rules give such a user nothing, by design.

## Edge cases

- **No session** (`user` is `null` or `undefined`): the provider uses an empty ability, so every `Can` renders nothing (the components still work).
- **Unverified user**: the shared rules return early, so the ability is empty, the same as no session.
- **`not` and `passThrough`**: `not` inverts the result; `passThrough` renders the children always and gives the result to a render function.

## Testing tips

- Render components with `renderToStaticMarkup` inside an `AbilityProvider`, as the existing tests do. No DOM is needed.
- Test three users: the owner of the object, another user, and no user. Add a verified and an unverified user when the rules depend on it.
- Test the rule itself in `@shared/authorization`. The component test only checks that `Can` renders or hides the children.
