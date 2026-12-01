# Analytics lib: overview

`@web/analytics` is a typed client-side wrapper over the Umami tracker script (`window.umami`). The web app uses it to send custom
events, and to build share links with the standard UTM params.

## The problem it solves

- Sending an event to Umami needs `window.umami`, which exists only after the tracker script loads. Events fired early (on mount) would be lost.
- Calls to `window.umami` can throw, and analytics must never break the UI.
- Event names and payloads should be typed, so a typo or a wrong payload fails in the editor.

## What it does

- `createTracker` returns a typed `track` and `identify`.
- Events sent before the tracker script is ready wait in a small queue, then are flushed in order or dropped.
- Every call to the tracker is wrapped in `try/catch`.
- `withUtm` sets `utm_source`, `utm_medium`, `utm_campaign` and `utm_content` on a URL, keeping the query it already has.

## What it does NOT do

- It is not `@umami/node`. A server-side send comes from the server's IP, with no visitor session, so it breaks the link between an event,
  its visitor and its UTM. Events are sent from the browser, where the visitor's session exists.
- It does not load the tracker script. The app adds the script to the page (and decides when, per the visitor's consent).
- It does not decide consent. The caller passes `enabled` and `identify` is only called for a visitor who agreed.
- It does not define the events of the app. The app owns the event map; this lib only types it.
- It has no runtime dependencies.

## Where it sits

| Aspect      | Value                                                     |
| ----------- | --------------------------------------------------------- |
| Scope       | `packages/web/*`: a frontend-only lib                     |
| Imported by | `apps/web` (its analytics module creates the app tracker) |
| Depends on  | Nothing at runtime. `@shared/utils` only for the tests    |
| Runtime     | The browser. It reads `window`                            |

## Vocabulary

- **Tracker**: the object returned by `createTracker`, with `track` and `identify`.
- **Event map**: a type that maps each event name to its payload. An event mapped to `undefined` takes no payload.
- **Payload** (`UmamiEventData`): a flat object of `string | number | boolean` values. No free text and no personal data.
- **Queue**: the bounded list of events waiting for `window.umami`.
- **UTM**: the `utm_*` query params that tell an analytics tool where a visit came from.
