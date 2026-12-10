# @web/alert best practices

## Recipes from the apps

### Release notes in the app layout

The app mounts `AlertCenter` in its signed-in layout, with the list its API
answers and one "seen" key per user, and only once the list has loaded:

```tsx
// apps/web: modules/alerts/components/alerts-controller.tsx (simplified)
const alerts = useAlertItems(); // undefined while it loads

if (!alerts) return null;

return <AlertCenter alerts={alerts} seenStorageKey={`alerts-seen:${user.id}`} />;
```

Each alert carries its `endsAt`, so the lib drops the ones that ended. The app
does not pass `onSeen`, so nothing is sent to the API: "seen" lives in the
browser.

### One key per user

`seenStorageKey` is the browser key where the seen ids are kept. Two users of
the same browser that share a key share the seen alerts, and a user who should
see a notice may never get it. The app's current key is the same for every
user, so it is a known gap: the right key is one that includes the user's id,
set when the user signs in.

```tsx
<AlertCenter alerts={alerts} seenStorageKey={`alerts-seen:${user.id}`} />;
```

Note that the component is keyed by the `seenStorageKey`: a new key starts over
with its own set of seen alerts.

### Acknowledge through the API

When an alert must be reported to the server (a consent, for example), pass
`onSeen` and call the API there. The lib calls it once per alert seen, and never
again when the user goes back and forward:

```tsx
<AlertCenter
  alerts={alerts}
  seenStorageKey={`alerts-seen:${user.id}`}
  onSeen={(alert) => {
    void markAlertSeen({ data: { alertId: alert.id } });
  }}
/>;
```

## Importance: choose by the consequence

- `low`: information. The user may close the dialog, so the last one of the
  queue can be skipped.
- `medium`: the user must read it. Only the button closes the dialog.
- `high`: the same, plus a wait on the button (5 seconds by default). Use it when
  the text must be read before going on, not as a way to hide the X.

A `low` alert placed among `high` ones is still shown last, because the queue
puts the most important first. Do not rely on the order of the list for this.

## Common mistakes

| Mistake                                                         | What happens                                                                                          | Fix                                                         |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| A `seenStorageKey` shared by every user                         | seen alerts carry over to other users of the browser                                                  | Include the user id in the key                              |
| Mounting `AlertCenter` with the list of a query that is loading | the ids that are not in the list yet are removed from the browser, so an alert seen before comes back | Mount it only once the query has data                       |
| Passing a list that is still loading                            | the ids that are not in the list yet are removed from the browser, so an alert seen before comes back | Pass the whole list only once it is loaded                  |
| Changing an alert's `id`                                        | the alert counts as new and shows again                                                               | Keep ids stable; use a new id for a new notice              |
| Using `useAlertQueue` outside the dialog                        | it throws                                                                                             | Use it only in a content component, or in a part's children |
| Using the parts outside a content component                     | `AlertCenter.nextButton` throws through the queue hook                                                | Render them inside a content component                      |
| An alert whose `type` has no component                          | it is skipped, not shown                                                                              | Register the component in `contentComponents`               |

## Writing alert text

- Keep the body short. The dialog is as tall as its text, up to the height of
  the screen, and with several alerts it has a fixed height.
- Put the action in the footer as a button, not as a link in the text.
- Links in the markdown open in another tab. Say so in the text when the link
  leaves the app.
- Images load when they are about to be seen. Give each one an `alt`.
- The button label defaults to "Entendi", "Próximo" and "Concluir". Pass
  `buttonLabel` only when the default does not say what the button does.

## Edge cases

- Going back and forth between alerts never reports an alert twice to `onSeen`.
- An alert that was already read in the dialog is not waited for again.
- Closing before the end is only possible on a `low` alert. The alerts after it
  stay for the next time.
- The list is fixed when the dialog opens. An alert added later waits for the
  next time the dialog opens.
- Without `seenStorageKey` the seen ids live only until the page closes, so the
  dialog returns on the next page load.
- A `high` alert's button counts down from the moment the alert is shown.

## Testing tips

- The queue logic is pure: `getPendingAlerts`, `reduceAlertQueue`,
  `getAlertCooldown`, `getAlertButtonLabel`, `getRemainingCooldown` and the seen
  helpers are tested with `bun test`. Test new logic the same way.
- The components are rendered with `renderToStaticMarkup` in tests, so the
  initial markup is covered, but not the timers or the dialog interactions. The
  `renderInQueue` helper in the test folder renders a part inside a queue.
- Use `makeAlert` (in the test folder) to build an alert with an id and an
  importance.
- Run `bun run test` and `bun run ts:check` in this package after a change, and
  `ts:check` in `apps/web`, which consumes it.
