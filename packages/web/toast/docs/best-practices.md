# @web/toast best practices

## Recipes from the apps

### Errors of the API, in one place

The app shows API errors from the query client's global error handler, so no
screen has to toast them. The handler skips the statuses the app handles
itself (401, 403, 404, 422) and shows the rest with the status as the title:

```ts
const NON_TOAST_ERROR_STATUSES = [401, 403, 404, 422];

if (NON_TOAST_ERROR_STATUSES.includes(status)) return;
toast.error({ title: `Erro ${status}`, description: errorMessage });
```

The handler is the only place that decides which API errors toast. A form or a
mutation that also toasts the same error shows it twice.

### Success after a form

A screen toasts what the user did, after it worked:

```ts
toast.success({ title: "E-mail verificado", description: "Sua conta está pronta." });
```

The app writes the title and the description in pt-BR.

### Provider at the root

The root route mounts `ToastProvider` with `position="bottom-right"`, above
the rest of the tree, so every screen can call `toast` without a provider of
its own.

## Pick the variant by what the user needs

| Variant   | Use it for                                      | Role read by screen readers |
| --------- | ----------------------------------------------- | --------------------------- |
| `success` | something that worked                           | `status`                    |
| `info`    | a neutral notice                                | `status`                    |
| `warning` | something to look at before it causes a problem | `status`                    |
| `error`   | something that failed and needs attention       | `alert`                     |

Use `error` only for a failure. A warning that is announced as an alert
interrupts the user.

## Common mistakes

| Mistake                                                            | What happens                                                     | Fix                                                                     |
| ------------------------------------------------------------------ | ---------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Toasting an API error in the screen and also in the global handler | the same error appears twice                                     | Toast it in one place                                                   |
| Calling `toast` in a render function                               | a toast fires on every render                                    | Call it in a handler, effect or mutation callback                       |
| A `timeout` of `0`                                                 | the toast stays until someone closes it                          | Give it a close control, in the basic toast or in a custom one          |
| A long message in `title`                                          | the heading wraps in the card                                    | Put the detail in `description`                                         |
| A `position` on every call                                         | the provider's position is ignored, so the app's layout is split | Set the position once on the provider; override it only for a real case |
| Using the lib's classes without the `@source` line                 | the classes of the lib are not generated                         | Add the `@source` line of [usage](./usage.md#setup-in-the-app)          |
| Forgetting `toast.css`                                             | the stacking and swipe animation do not work                     | Import `@web/toast/toast.css` in the global CSS                         |

## Positions and mobile

- A toast with a `position` on a small screen still goes to the top.
- With several positions in use, each one stacks on its own. Two toasts in
  different corners do not push each other.
- On a phone, a `bottom-*` provider position puts the toasts at the top. Do
  not plan the layout around the bottom of the screen on mobile.

## Edge cases

- `toast.dismiss(id)` only closes a toast whose position is known to the lib.
  Call it with the id that the `toast.*` call returned.
- `toast.dismiss()` with no id closes every toast in every position.
- The default position is set by the provider's effect. A toast fired before
  the provider mounts uses `bottom-right`.
- `limit` (default 5) is the number of toasts of one position that the provider
  shows at once.
- `toast.custom` renders in the same card as the basic toasts. A custom
  component should not add its own outer frame or padding; pass `className`
  to change the card instead.

## Testing tips

- The API, the managers and the position rules are tested with `bun test`: the
  managers are replaced with spies, and `window.matchMedia` is stubbed for the
  mobile rule. Test new logic that way.
- The React components (the provider, the stack, the list and the basic toast)
  render Base UI portals and need a DOM library. The repo does not have one;
  ask before adding it.
- Run `bun run test` and `bun run ts:check` in this package after a change, and
  `ts:check` in `apps/web`.
