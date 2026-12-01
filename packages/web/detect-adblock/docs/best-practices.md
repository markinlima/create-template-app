# Ad blocker detection lib: best practices

## How the apps use it

`apps/web` adds the `vite` entry in its Vite config (`adblockBait()`), so the own bait script exists in dev and in the build with the
default path. The app code does not call `detectAdblock` yet: the call and the dialog are still to be written by the app.

## Recipes

### Serve the bait script with the plugin

Always register `adblockBait()` in the Vite config of an app that calls `detectAdblock`. Without a file at the bait address, the script
probe's `error` event fires and the lib reports a blocker that is not there.

### Keep `ownBaitUrl` and the plugin path in sync

If the app changes the bait path, change both: the `path` of `adblockBait()` and the `ownBaitUrl` of `detectAdblock()`. Otherwise the
probe fails with a missing file and counts as blocked.

### Probe the requests the app really makes

Give `requests` the endpoints the app calls, with the same method and query string. Blockers match on those, and a probe to another
address finds nothing.

```ts
await detectAdblock({
  requests: [{ url: "https://analytics.example.test/api/send", method: "POST" }],
});
```

### Probe scripts with a script, not a fetch

The script probes use a `<script>` element on purpose. A blocker can let a `fetch` through and cut the same path when it is loaded as a
script, so the probe must load it the same way.

### Keep the probe count small and the timeout honest

Each request probe is one request. Pass only the requests that a blocker is expected to cut. A probe that is slow counts as "not
blocked", so a short `timeoutMs` may miss a slow blocker, and a long one delays the answer when none is found.

## Recommended configuration

| Option              | Recommendation                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------------- |
| `ownBaitUrl`        | Keep the default `/ads/ads.js` unless it clashes with a real route. Pair it with `adblockBait()`. |
| `thirdPartyBaitUrl` | Keep the default. Set `null` when the app must not load a third-party script at all.              |
| `requests`          | The app's analytics and error-report requests, built from its own envs.                           |
| `timeoutMs`         | The default (`5000`) unless the app has a reason to change it.                                    |

## Common mistakes

- **No bait file in the build.** The own script probe fails, so the lib reports a blocker for every visitor. Register `adblockBait()`.
- **Mismatched bait path.** The plugin and `ownBaitUrl` must name the same path.
- **A `fetch` in place of a request probe that matches the real code.** A different method or query can pass when the real request is cut.
- **Probing a request the app does not make.** A probe to a made-up address tells nothing about the real requests.
- **Treating `false` as proof of no blocker.** `false` means no probe found one. Some blockers are not matched by any probe.
- **Importing `vite` in the main entry.** The main entry runs in the browser. The `vite` entry is for the config only.

## Edge cases

- **A probe that never answers** counts as "not blocked" after `timeoutMs`.
- **A blocker turned on after the first load**: the cache buster on the own bait script keeps the browser from reusing a cached answer.
- **`ownBaitUrl: null` or `thirdPartyBaitUrl: null`**: that script probe is skipped; the rest still run.
- **No requests and both scripts skipped**: only the bait element runs.
- **The server build**: the plugin writes the bait file only to the client build. A server environment needs no bait.

## Testing tips

- The DOM probes (bait element, bait script) and `fetch` are mocked in the unit tests. The real behavior needs a browser with a real blocker.
- Test `detectAdblock` with each probe returning `true` and `false`, and with a slow probe that hits `timeoutMs`.
- Test `adblockBait` by calling its hooks with a fake `this` and a fake dev server, as the existing tests do.
- Check a real build and `vite dev` by hand after changing the plugin: the test suite does not run Vite.
