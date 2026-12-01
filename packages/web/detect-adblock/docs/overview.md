# Ad blocker detection lib: overview

`@web/detect-adblock` tells, in the browser, whether an ad blocker is on. A page cannot ask the browser directly, so the lib looks for
the effects a blocker leaves behind and answers `true` as soon as one of them shows.

## The problem it solves

- Some features (an analytics script, an error report) are cut by blockers. The app wants to know, so it can ask the visitor to turn the
  blocker off.
- No browser API reports a blocker. The only signals are the side effects: hidden elements, cancelled scripts and cancelled requests.

## What it does

- `detectAdblock()` runs several probes in parallel and resolves `true` with the first one that finds a blocker, or `false` when all are
  done and none did. It never rejects.
- The probes are:
  - a **bait element** with the class names of an ad, which cosmetic filters hide;
  - an **own bait script**, served by the app from a path named like an ad;
  - a **third-party bait script**, a well-known ad script that filter lists block;
  - **request probes**, the real requests the app makes (analytics, error reports), so a blocker that cuts those addresses is found.
- The Vite plugin (`@web/detect-adblock/vite`) serves the own bait script, so the app does not write it by hand.

## What it does NOT do

- It only detects. What the app does with the answer (the dialog that asks the visitor to turn the blocker off) belongs to the app.
- It does not know Umami, Sentry or any other service. The app passes the requests it makes, read from its own envs.
- It is not a server-side check. It runs in the browser only.
- It does not promise to find every blocker. A blocker with no matching rule for any probe is not found.

## Where it sits

| Aspect      | Value                                                                                        |
| ----------- | -------------------------------------------------------------------------------------------- |
| Scope       | `packages/web/*`: a frontend-only lib, with a second entry for Vite                          |
| Entries     | `@web/detect-adblock` (browser) and `@web/detect-adblock/vite` (build and dev server)        |
| Imported by | `apps/web`: the `vite` entry in its Vite config. The main entry is not called by the app yet |
| Depends on  | `vite` (the `vite` entry only). The main entry has no runtime dependencies                   |
| Runtime     | The browser (`document`, `fetch`, `setTimeout`). It is not used on the server                |

The main entry must not import `vite`, because the browser bundles it.

## Layout of the code

- The root of `src/` is the main entry: the `detectAdblock` function, its probes, and the folders of `constants/`, `types/` and `utils/`.
- `vite/` is the `vite` entry, a folder of its own with the plugin and its constants, types and utils.
- One function per file, with its test beside it.

## Vocabulary

- **Probe**: one check. Each one resolves `true` (blocked) or `false` (not blocked).
- **Bait**: something that a blocker is expected to hide or cut, set up only to be caught.
- **Cosmetic filter**: a blocker rule that hides elements by their class names.
- **Network filter**: a blocker rule that cancels requests by address, resource type or query.
- **Cache buster**: a changing query (`bait=<time>`) added to the own bait script, so the browser does not reuse an old answer.
