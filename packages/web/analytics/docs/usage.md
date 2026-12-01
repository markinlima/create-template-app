# Analytics lib: usage

## Install

Declare the lib in the consuming workspace's `package.json` as a workspace dependency:

```json
"@web/analytics": "workspace:*"
```

Then run `bun install` at the repo root.

## Public API

Everything is exported from the package entry (`@web/analytics`).

| Export                 | Kind     | Purpose                                                          |
| ---------------------- | -------- | ---------------------------------------------------------------- |
| `createTracker`        | function | Creates a typed tracker (`track` and `identify`)                 |
| `CreateTrackerOptions` | type     | Options of `createTracker` (`enabled`, `debug`)                  |
| `Tracker`              | type     | What `createTracker` returns                                     |
| `TrackerEvents`        | type     | Constraint for an event map (name to payload)                    |
| `TrackArguments`       | type     | The arguments of `track` after the name, for a payload type      |
| `UmamiEventData`       | type     | Flat payload of a custom event                                   |
| `UmamiEventValue`      | type     | One value of a payload: `string \| number \| boolean`            |
| `UmamiTracker`         | type     | The part of `window.umami` this lib uses                         |
| `withUtm`              | function | Sets the `utm_*` params on a URL                                 |
| `WithUtmOptions`       | type     | Options of `withUtm` (`source`, `medium`, `campaign`, `content`) |

### `createTracker<TEvents>(options?)`

Options:

| Option    | Type                       | Default | Meaning                                                                   |
| --------- | -------------------------- | ------- | ------------------------------------------------------------------------- |
| `enabled` | `boolean \| () => boolean` | `true`  | Whether events are sent at all. A function is asked on every event.       |
| `debug`   | `boolean \| () => boolean` | `false` | Logs each event with `console.debug`. A function is asked on every event. |

Returns a `Tracker<TEvents>`:

| Member     | Signature                  | Behavior                                                                                            |
| ---------- | -------------------------- | --------------------------------------------------------------------------------------------------- |
| `track`    | `track(name, data?)`       | Sends an event. The payload is required only when the event maps to an object. Never throws.        |
| `identify` | `identify(userId: string)` | Ties the session to an internal id. Does nothing while the script has not loaded or events are off. |

## Examples

### Define the event map and create the tracker

```ts
import { createTracker } from "@web/analytics";

type AppEvents = {
  "sign-up": undefined;
  "sign-in": { method: "email" | "username" };
};

export const analytics = createTracker<AppEvents>({
  enabled: () => readMetricsConsent(),
});

analytics.track("sign-up");
analytics.track("sign-in", { method: "email" });
```

`readMetricsConsent` stands for the app's own consent check. It is a placeholder here.

### Turn on the debug log

```ts
const analytics = createTracker<AppEvents>({
  debug: () => import.meta.env.DEV,
});
```

### Identify a visitor who agreed to be tracked by id

```ts
analytics.identify(internalUserId);
```

Pass an internal id only (never a name, an e-mail or anything personal).

### Build a share link with UTM params

```ts
import { withUtm } from "@web/analytics";

const shareUrl = withUtm("https://example.test/p/1", {
  source: "whatsapp",
  medium: "share",
  campaign: "post",
});
// "https://example.test/p/1?utm_source=whatsapp&utm_medium=share&utm_campaign=post"
```

`content` is optional and set only when given.

## Types for the wider app

- `TrackArguments` and `Tracker` let a wrapper or a hook accept the tracker's types without repeating them.
- `UmamiTracker` and the global `window.umami` declaration are provided by the lib, so an app does not declare them again.
