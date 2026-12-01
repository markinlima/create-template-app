# Update lib: best practices

## How the app uses it

`apps/web` wires the lib in three places:

- `vite.config.ts` creates the build id with `createBuildId()` and passes it to `updateChecker({ buildId })`.
- The app's `src/lib/update/` folder creates the checker once with `currentBuildId` from its client env, and throws when the id is missing.
- The update popup in `src/modules/update/components/` reads `useHasNewUpdate()` and shows the notice (a placeholder for now).

The web server sends `version.json` with `no-cache`, so a tab always asks for the current file.

## Recipes

### Create the checker once

Create it in one module and import its hooks everywhere. Each `createUpdateChecker` call makes its own store and its own timer, so a second
call starts a second check.

### Pass the same build id to the code and the file

Create the id once per Vite run, and give it to the plugin. The code reads the same id through `VITE_BUILD_ID`. Two ids would make every
tab look out of date.

### Make the notice a reload, not a surprise

Show the notice when `useHasNewUpdate()` is `true`, and let the user reload when they choose. The flag stays `true` until the page
reloads. If the user can dismiss the notice, the app keeps that choice itself: the lib does not reset the flag.

### Read extra fields from the file, typed

Give the fields to the plugin with `content`, extend `updateFileSchema` with the same fields, and pass the schema as `schema`. Then
`useUpdateData()` has their types, and a file without them is never an update. Keep the schema in one place, next to the checker.

### Ask again when it matters

Call `check()` when the user does something that depends on the build, such as before a long form is submitted. The check does not
wait for the interval.

### Use `useUpdateState` when a component needs both values

It re-renders only when `hasNewUpdate` or `data` changes, so a component that shows the version and the notice does not render on every
store update.

## Recommended configuration

| Option                      | Recommendation                                                                                        |
| --------------------------- | ----------------------------------------------------------------------------------------------------- |
| `intervalMs`                | The default (5 minutes). Shorter costs a request per tab for little gain.                             |
| `treatPreloadErrorAsUpdate` | Keep `true` (the default) for a SPA with lazy routes: a missing chunk means the tab is out of date.   |
| `fileName`                  | Keep `version.json` unless it clashes with a route. Use the same value in the plugin and the checker. |
| `buildId`                   | Let the plugin create it (`createBuildId`) and pass it to the code. Do not write one by hand.         |
| Web server                  | `no-cache` for the file, so a CDN or a browser never serves an old build's file.                      |

## Common mistakes

- **No `updateChecker` in the Vite config.** The file is missing, so the checker never finds an update, and nothing reports it.
  The `VITE_BUILD_ID` is missing too, so the app stops at start.
- **A different `fileName`** in the plugin and in the checker. The checker asks for a file that does not exist: it never finds an update.
- **Two ids**: a `buildId` in the plugin that differs from the id the code reads. Every tab then looks out of date.
- **A cached file.** A CDN or a rule that caches `version.json` makes the update late or never. The file must be `no-cache`.
- **An extra field the file does not have.** A schema that requires `version` with a file that has none never reports an update. Check
  the file after a build: `dist/client/version.json` has the id and the fields.
- **Calling `createUpdateChecker` in a component.** It makes a new store and timer on each render. Call it in a module.
- **Expecting `hasNewUpdate` to go back to `false`.** It stays `true` until the page reloads.
- **Expecting the check to run with no component reading it.** The timer runs only while a hook is mounted.

## Edge cases

- **Offline, a missing file, a non-JSON answer, or a schema mismatch**: `check` changes nothing. A failure is never an update.
- **A lazy chunk that is gone** sets `hasNewUpdate` to `true` at once, even if the file still says the same id. With
  `treatPreloadErrorAsUpdate: false`, it does not.
- **A tab in the background** gets the timer, which browsers may slow down. The check also runs when the tab comes back to the front.
- **Dev server**: the plugin serves the file from the dev server with `no-store`, so the check works in `vite dev`.
- **The server build of the app** (Nitro) runs the same plugin hook, and the plugin writes the file only for the client environment.

## Testing tips

- Test `fetchUpdateFile` and the store with a fake `fetcher`: a matching id, a different id, a `404`, a bad JSON answer and a schema mismatch.
- Test the events with a fake `events` object, so the visibility and the preload error do not need a browser.
- The hooks need a client render to test their effects. The suite reads the initial state with `renderToStaticMarkup` and tests the rest
  through the store. A DOM library is not added yet.
- After a change to the plugin, build the app and read the written file: it must carry the id and the content.

## Open points

- The check comment says it skips the service worker's cache too, but `cache: "no-store"` only controls the browser's HTTP cache. If the
  service worker answers the file, an update can be late. Check it with the PWA setup and decide whether the file needs a rule in the service
  worker (for example, a `NetworkOnly` route for the file).
