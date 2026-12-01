# Analytics lib: best practices

## How the apps use it

`apps/web` creates one tracker in its analytics module, with its own event map and an `enabled` function that reads the visitor's
metrics consent and whether Umami is configured. Other modules import that tracker, not this lib directly.

The privacy module calls `identify` only after the visitor allowed tracking by id.

## Recipes

### One tracker per app, typed by one event map

Keep the event map in one file of the app and create the tracker once. Each event is then checked at compile time.

```ts
export type WebAnalyticsEvents = {
  "sign-up": undefined;
  "sign-in": { method: "email" | "username" };
};
```

### Ask consent on every event

Pass `enabled` as a function, so a choice the visitor makes at runtime takes effect at once. A boolean is fixed when the tracker is created.

```ts
const analytics = createTracker<WebAnalyticsEvents>({
  enabled: () => isUmamiEnabled && readTrackingPermissions().metrics,
});
```

### Keep the payload flat and anonymous

- Use `string`, `number` or `boolean` values only.
- Use small sets of values (`"email" | "username"`), not free text.
- Never send names, e-mails, or ids of people. For `identify`, use an internal id only.

## Recommended configuration

| Setting   | Recommendation                                                                             |
| --------- | ------------------------------------------------------------------------------------------ |
| `enabled` | A function that checks both "the tracker is configured" and "the visitor allowed metrics". |
| `debug`   | A function tied to the dev build, for example `() => import.meta.env.DEV`.                 |

## Common mistakes

- **Declaring a payload with nested objects or arrays.** `UmamiEventData` only accepts flat `string | number | boolean` values, so the type rejects them.
- **Passing a payload to an event mapped to `undefined`** (or no payload to an event that has one). The type rejects both.
- **Calling `identify` for every visitor.** Only call it when the visitor agreed to be tracked by id.
- **Using `@umami/node` for server events.** It loses the visitor session, so the event is not linked to its visitor or UTM.
- **Passing a boolean `enabled` when the choice can change.** Use a function instead.

## Edge cases

- **Events before the script loads.** They wait in a queue of up to 20 events, polled every 250 ms for up to 10 s. Events past the limit,
  or still waiting after 10 s, are dropped. Events are flushed in the order they were sent.
- **Events while `enabled` is false.** Nothing is queued and nothing is sent.
- **Errors from `window.umami`.** `track` and `identify` catch them, so a broken tracker never breaks the UI.
- **Umami is not configured or is blocked.** `window.umami` never appears. Events are queued, then dropped after 10 s. The UI keeps working.

## Testing tips

- Stub `window` with the shared test helper (`stubGlobal` from `@shared/utils/test`) and fake the timers, so the queue is deterministic.
- Test the three states: `window.umami` missing (queue), present (send), and `enabled: false` (nothing).
- Test `withUtm` with and without `content`, and with a URL that already has a query.
