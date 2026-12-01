# Ad blocker detection lib: usage

## Install

Declare the lib in the consuming workspace's `package.json`:

```json
"@web/detect-adblock": "workspace:*"
```

For the Vite plugin, the app uses the second entry, `@web/detect-adblock/vite`, from the same package.

Then run `bun install` at the repo root.

## Public API

### Main entry (`@web/detect-adblock`)

| Export                 | Kind     | Purpose                                                        |
| ---------------------- | -------- | -------------------------------------------------------------- |
| `detectAdblock`        | function | Resolves `true` when an ad blocker is found, `false` otherwise |
| `DetectAdblockOptions` | type     | Options of `detectAdblock`                                     |
| `RequestProbe`         | type     | One request the app makes, to probe by address                 |

### Vite entry (`@web/detect-adblock/vite`)

| Export               | Kind     | Purpose                                                                       |
| -------------------- | -------- | ----------------------------------------------------------------------------- |
| `adblockBait`        | function | Vite plugin that serves the own bait script in dev and writes it to the build |
| `AdblockBaitOptions` | type     | Options of `adblockBait` (`path`)                                             |

### `detectAdblock(options?)`

Returns `Promise<boolean>`.

| Option              | Type             | Default                                                                | Meaning                                                        |
| ------------------- | ---------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------- |
| `baitClassNames`    | `string`         | `"adsbox ad-banner ad-placeholder pub_300x250 text-ad textAd text_ad"` | Class names given to the bait element                          |
| `ownBaitUrl`        | `string \| null` | `"/ads/ads.js"`                                                        | Path of the bait script the app serves. `null` skips the probe |
| `thirdPartyBaitUrl` | `string \| null` | `"https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"`     | A well-known ad script. `null` skips the probe                 |
| `requests`          | `RequestProbe[]` | `[]`                                                                   | The real requests the app makes, probed by address             |
| `timeoutMs`         | `number`         | `5000`                                                                 | Time, in ms, a probe waits before it counts as "not blocked"   |

### `RequestProbe`

| Field    | Type              | Default  | Meaning                                                |
| -------- | ----------------- | -------- | ------------------------------------------------------ |
| `url`    | `string`          | required | The address, with the query string the real code sends |
| `method` | `"GET" \| "POST"` | `"GET"`  | The method of the real request                         |

### `adblockBait(options?)`

| Option | Type     | Default         | Meaning                                                                               |
| ------ | -------- | --------------- | ------------------------------------------------------------------------------------- |
| `path` | `string` | `"/ads/ads.js"` | The address the bait script is served from. It must equal the `ownBaitUrl` of the app |

## Examples

### Register the bait plugin

```ts
// vite.config.ts
import { adblockBait } from "@web/detect-adblock/vite";

export default defineConfig({
  plugins: [adblockBait()],
});
```

### Detect with the defaults

```ts
import { detectAdblock } from "@web/detect-adblock";

const hasAdblock = await detectAdblock();
```

### Add the app's own requests

```ts
const hasAdblock = await detectAdblock({
  requests: [
    { url: "https://analytics.example.test/api/send", method: "POST" },
    { url: "https://errors.example.test/api/1/envelope/?sentry_version=7", method: "POST" },
  ],
});
```

The addresses are placeholders. Build them from the app's own envs, with the same query string the real code sends.

### Use a custom bait path

```ts
// vite.config.ts
adblockBait({ path: "/static/promo.js" });

// app code
await detectAdblock({ ownBaitUrl: "/static/promo.js" });
```

The two values must match.

### Skip the script probes

```ts
await detectAdblock({ ownBaitUrl: null, thirdPartyBaitUrl: null });
```

Only the bait element and the request probes run.
