# TODO: optional desktop app (Electron)

Idea: an optional desktop app, as a separate project, built with the same
technologies as `apps/web`. It has native features (notifications, system
tray, file management, window and global shortcuts) that a browser cannot do
well. Generic features work the same in both. Like Discord: one UI, a bridge
to the system, and features that appear or disappear by environment.

Status: idea only. Nothing is implemented. Plan before implementing (see
`.agents/rules/ai/plan-before-implementing.md`).

## Target structure

```
packages/web/native/        # generic contract, no Electron
  NativeApi                 # notifications, tray, files, window, shell, updates
  NativeProvider, useNative(), useCapability(name)
  createWebNative()         # browser adapter; unsupported features return supported: false

apps/web/                   # unchanged; uses useCapability, never imports Electron
apps/desktop/               # optional, separate project
  electron/main.ts          # window, tray, IPC, fs, auto-update
  electron/preload.ts       # exposes NativeApi through contextBridge (typed)
  electron/native/          # desktop implementation of NativeApi
```

## Dependency rules

- `apps/desktop` imports `@web/*` and `@shared/*`. It never imports `apps/web`.
- `apps/web` and `apps/desktop` talk to the backend only over HTTP.
- No `@web/*` package imports Electron. Code that needs the system depends on
  the contract only.
- System code (tray, fs, native notifications) lives in `apps/desktop`.
  UI code lives in packages.

## Capabilities

| Capability         | Web                                                       | Desktop                 |
| ------------------ | --------------------------------------------------------- | ----------------------- |
| Notifications      | Notification API (needs permission)                       | native OS notifications |
| Tray / menu        | no                                                        | yes                     |
| Files              | download; File System Access (Chromium, user picks files) | read and write directly |
| Window / shortcuts | no                                                        | yes                     |
| Open external link | yes                                                       | yes                     |
| Auto-update        | reload the page (`@web/update`)                           | `electron-updater`      |

UI always checks `useCapability(...)`. When it is `false`, show a reduced
version or hide the feature.

## Open decisions

1. **Renderer.**
   - A. Discord model (recommended): the desktop loads the `apps/web` build and
     injects the desktop `NativeProvider`. One UI, no duplication. Desktop-only
     screens live in `apps/web` behind `useCapability`.
   - B. Own renderer in `apps/desktop`: own Vite and routes. Shared screens must
     move to packages. More isolation, more duplication.
2. **Auth on desktop.**
   - Cookie session as on the web (check that the API domain works inside Electron).
   - Or a token stored with Electron `safeStorage`.
3. **Shell.** Electron (recommended, mature) or Tauri (smaller, needs Rust).
   The structure above works for both; only `electron/` changes.
4. **Optional in the template.** Is `apps/desktop` a ready example, or only a
   documented recipe to add later?

## Phases

### Phase 0: decisions

- [ ] Answer open decisions 1 to 4.
- [ ] Write the plan (`apps/desktop` layout, build flow, auth, tests) and get it approved.

### Phase 1: contract

- [ ] Create `packages/web/native` with `NativeApi`, `NativeProvider`, `useNative()`, `useCapability()`.
- [ ] Implement `createWebNative()` with the browser features it can do.
- [ ] Use the provider in `apps/web` (default: web adapter). No behavior change.
- [ ] Unit tests for the capability fallbacks.

### Phase 2: desktop shell

- [ ] Create `apps/desktop` (workspace, `package.json` with `--- APP ---` sections, `AGENTS.md`).
- [ ] Main process: open a window that loads the web build. Pick the loading
      method (local server on a free port, or a custom protocol) and test
      routing, cache and cookies.
- [ ] Preload: expose `NativeApi` through `contextBridge` with typed IPC.
- [ ] Build flow: `apps/web` build feeds the desktop; wire it through Turborepo.

### Phase 3: native features

- [ ] Notifications (native).
- [ ] System tray with menu and close-to-tray.
- [ ] File management (read, write, pick, open folder) with safe paths.
- [ ] Global shortcut and window state (size, position).
- [ ] Desktop-only screens in `apps/web`, gated by `useCapability`.

### Phase 4: release

- [ ] Packaging with `electron-builder` (or Forge) for Windows, macOS and Linux.
- [ ] Code signing and notarization (macOS, Windows): needs certificates and CI secrets.
- [ ] Auto-update (`electron-updater`) with a release channel.
- [ ] CI matrix per OS.
- [ ] Release docs in `.agents/memory/releases.md` and `apps/desktop/docs/`.

## Risks

- Cookie sessions may not work inside Electron if the API is on another domain.
- Code signing has a real cost (certificates, Apple account) and blocks macOS and Windows releases.
- Desktop-only code inside `apps/web` (option A) must stay behind capabilities,
  or the web build grows and the web gets harder to read.
- Each desktop build carries Chromium and Node (roughly 100 MB or more per app).

## Out of scope (for now)

- Mobile apps.
- A PWA install flow (already covered by `@web` PWA setup; evaluate separately).
