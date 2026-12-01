# Update lib: overview

`@web/update` tells an open tab that a newer build of the web app was published. A tab keeps running the code it loaded, so after a
deploy it stays on the old build until it reloads. This lib finds out that a new build exists, so the app can offer a reload.

## The problem it solves

- A deploy replaces the files on the server. A tab that is already open keeps the old code, and its lazy chunks (the files of routes not
  yet loaded) may no longer exist.
- The app needs a reliable signal of "a newer build exists", with no guess and no saved state in the browser.
- The signal must not produce false alarms: a request that fails (offline, a missing file, a page of HTML instead of JSON) is never an update.

## What it does

- The build writes a small file (`version.json` by default) with its build id. The id is the time the build started.
- The tab knows its own id from the code it was built with (`import.meta.env.VITE_BUILD_ID`).
- The tab fetches the file every `intervalMs` (5 minutes by default) and when it comes back to the front. A different id is an update.
- When a lazy chunk fails to load (`vite:preloadError`), that counts as an update too, unless the app turns it off.
- The app can add fields to the file (a version number, release notes) and read them with `useUpdateData`.
- The hooks start the timer and the listeners only while a component reads them, and stop them when the last one unmounts.

## What it does NOT do

- It draws no notice and does not reload the page. The app writes the notice (its popup) and the reload.
- It does not compare versions. The id is a timestamp; a version number is the app's own field.
- It does not update the service worker or the cache of the PWA. The file is fetched with `cache: "no-store"`.
- It does not run on the server. Only the browser checks; the Vite plugin only writes the file and defines the id.
- It does not keep anything in the browser: the tab's build is the id the code was made with.

## Where it sits

| Aspect      | Value                                                                                                        |
| ----------- | ------------------------------------------------------------------------------------------------------------ |
| Scope       | `packages/web/*`: frontend lib, with a Vite plugin entry. Used by `apps/web`                                 |
| Entries     | `@web/update` (the runtime, bundled by the browser) and `@web/update/vite` (the Vite plugin)                 |
| Depends on  | `zustand` (the state), `zod` (the file's shape), `react`; `vite` for the plugin only                         |
| Imported by | `apps/web`: its Vite config (`updateChecker`, `createBuildId`), its `lib/update` module and the update popup |
| Server      | The web server must send the file with `no-cache`, so a tab always gets the current one                      |

## Vocabulary

- **Build id**: a string of digits, the time the build started. Every Vite run makes a new one.
- **Update file**: the JSON file the build writes, `{ ...content, buildId }`.
- **Current build id**: the id the running code was made with.
- **Update state**: `hasNewUpdate` (a boolean that stays `true` once set) and `data` (the file as published at the last check, or `null`).
- **Check**: one request for the update file. It never fails loudly: a failure leaves the state as it was.
- **Preload error**: the browser's failure to load a lazy chunk, which Vite reports on `window`.
