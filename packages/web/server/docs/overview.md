# Web server lib: overview

`@web/server` is the web server of a web app. It is a small Bun server, built with [Nitro](https://nitro.build), that serves the static
build of a single-page app (SPA) and answers the few pages whose tags come from data.

## The problem it solves

- A SPA build is a folder of files. Something must serve them with the right headers: the `ETag`, the `Cache-Control`, the security
  headers, the compressed copies, and a `304` when the browser already has the file.
- Every address that is not a file must get the app's `index.html`, so the client router can render the page.
- A crawler that does not run JavaScript, and a link preview, need the tags of a page with data in the HTML the server sends.
- Each web project would otherwise write the same server again. The logic lives in the lib; each app only writes its config and its routes.

## What it does

- Reads the whole build into memory when the server starts. Files up to a size limit are kept in memory; bigger ones are streamed from disk.
- Answers each file with the best variant the client accepts: Brotli, then gzip, then the raw file. The compressed copies come from the build.
- Sends the security headers and the `Cache-Control` of each file, computed once.
- Answers `304` for a matching `ETag`.
- Answers a missing file under some prefixes (by default `/assets/`) with `404`, so an old build's hashed file fails instead of returning the app.
- Falls back to `index.html` for every other address (the SPA fallback), unless the app turns it off.
- Sends the security headers on error answers too.
- Answers `/healthz` with `200` when the build is loaded, and `503` when it is not. It asks nothing of any other service.
- Renders the tags of a page with data (`defineHeadRoute`): the shell with the tags of the content. With nothing to show, it answers the
  shell with a `noindex` tag and status `200`, never cached.
- Copies the `health-check` script into the output folder, for the image's `HEALTHCHECK`.

## What it does NOT do

- It does not compress at run time. The build writes the `.gz` and `.br` copies; the server only serves them.
- It does not render the app. The browser runs the SPA; the server only sends HTML and files.
- It does not hold business logic. The routes of the app (in `server/routes/`) and the API they ask are the app's own.
- It does not check the health of the API or any other service. A front end that is up is never reported down for something outside it.
- It does not set headers on every request through the response's `headers`. Those are set per variant, or on error answers only, for speed.

## Where it sits

| Aspect     | Value                                                                                                                                          |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Scope      | `packages/web/*`: a frontend lib that runs on the server. It is used by `apps/web` (the Vite config and `server/`)                             |
| Entries    | `@web/server` (what the app imports in `server/`), `@web/server/config` (the config and `getServerEnv`), `@web/server/vite` (the Vite plugins) |
| Depends on | `nitro`, `vite`, `zod`, and `@web/seo` (for the `head` entry of `@web/seo`)                                                                    |
| Runtime    | Bun (the Nitro `bun` preset)                                                                                                                   |

The `config` entry is separate from the main entry on purpose: the main entry reads the config (for the routes with data), so a config
that imported it would make the two import each other.

## How it is wired

- `webServer()` returns Nitro's plugins, then the web server module, a Vite plugin that is also a Nitro module. The module adds the
  handlers on `/**` in this order: the security headers of errors, the files, and the SPA fallback. The `/healthz` route is more
  specific, so it wins over them.
- The module hands the app's config to the server through a virtual module (`#web-server/runtime`), which exists only while Nitro
  bundles the server. Only one file of `lib/` imports it directly; the rest of `lib/` reads the values from that file.
- The module finds the client's folder from the server's folder, and copies the health-check script into the output folder, next to
  `server/` and `client/`, for the image.
- It turns off Nitro's `immutable` rule for the hashed-assets folder, so a `404` there is not cached for a year. The files carry their
  own `Cache-Control`.

## Layout of the code

- `handlers/` and `plugins/`: what Nitro loads. They only call functions.
- `scripts/`: files copied into the output as they are, to run alone (the health check). No imports.
- `lib/`: what needs the running server (the config and the build, read once, the API client, the shell).
- `utils/`: pure functions, grouped by concern: `files/`, `head-route/`, `health/`, `config/`.
- `types/` and `constants/`: the config types and the defaults. `vite/` is the `@web/server/vite` entry, with its own folders.

## Vocabulary

- **Build**: the output of `vite build`: the client files, and the `.gz` and `.br` copies next to them.
- **Shell**: the `index.html` of the build. Tags for a page are injected into it.
- **Variant**: one way to send a file (raw, gzip or brotli), with its own `ETag`.
- **Cache rule**: a `Cache-Control` value for the addresses that match. The first rule that matches wins.
- **Head route**: a route of the app that answers with the shell and the tags of its content (`defineHeadRoute`).
- **Fallback**: the shell, for an address that is not a file.
- **Health check**: the `/healthz` address and the script that asks it, run by the image.
- **Server config**: `server/web-server.config.ts` in the app, written with `defineWebServer`.
