# Web server lib: best practices

## How the apps use it

`apps/web` uses the lib in three places:

- `vite.config.ts` calls `webServer({ env, nitro })` with the public envs of the build and its Nitro options (`serverDir: "./server"`,
  the output folders, the renderer for `vite dev` only).
- `server/web-server.config.ts` calls `defineWebServer` with the security headers (a function), the cache rules, the default
  `Cache-Control` and the API the page routes ask.
- `server/constants/server-env.ts` calls `getServerEnv` once, so the server code reads its envs by name.

The app has no `server/routes/` folder yet, so no page with data is served. Its `index.html` tags come from `seoPrerender`, and the
health check runs from the image's `HEALTHCHECK` (`bun health-check.ts`, on `PORT`, default `5173`).

## Recipes

### Cache hashed files for a year, and the HTML for minutes

Put the rules from the most specific to the least, because the first match wins:

```ts
cacheRules: [
  { match: "/assets/", cacheControl: "public, max-age=31536000, immutable" },
  { match: /^\/(images|videos)\//, cacheControl: "public, max-age=86400" },
  { match: /^\/(version\.json|manifest\.webmanifest)$/, cacheControl: "no-cache" },
],
defaultCacheControl: "public, max-age=300",
```

The HTML gets the default. It names the current hashed files, so five minutes is how long a tab can hold a replaced build. The files
that tell the app a new build exists are asked again every time.

### Keep the hashed files' 404 out of the app

Leave `notFoundPrefixes` at its default (`["/assets/"]`), or list the folders where a hash changes. A page from an old build asking for
an old file then gets `404`, and not the app's `index.html`.

### Compute the security headers once

Pass `securityHeaders` as a function when a value comes from the environment. It runs once, when the server starts, so one image serves
every environment:

```ts
securityHeaders: () => buildSecurityHeaders({ umamiUrl: process.env.VITE_UMAMI_URL }),
```

Keep only what must be the same on every response. A header that differs per page belongs to the route, not to the config.

### Give the server code only public envs

`webServer({ env })` copies the values into the server bundle. Pass only public values, the ones the browser already has. Read them with
`getServerEnv<TEnv>()` in one file of the app, and import that file where it is needed.

A value that changes per environment (such as the Umami address in the security headers) can be read from `process.env` in a config function, which runs once when the server starts.

### Answer a page with data through `defineHeadRoute`

Use it for a page whose tags come from data (a post, a profile), so a crawler and a link preview see the title and the image.

- Check the params with a Zod schema. Bad params give the site's tags, not an error.
- Let `load` return `null` for content that does not exist or is private. The page then gets the site's tags and is never cached.
- Keep `indexable: false` (the default) for a private page; set `true` only for content a search engine should show.
- Use `fallbackTags` when the site's tags are not right for an empty page (for example, a title that says "not found").

### Keep the health check honest

`/healthz` says whether the server can serve the app. Do not add a check of the API or another service to it: a front end that is up
must not be reported down for something outside it. Add such a check to the app's monitoring instead.

## Recommended configuration

| Option                | Recommendation                                                                                                              |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `cacheRules`          | Hashed files for a year; files that change without a new hash for a day; the files that signal a new build with `no-cache`. |
| `defaultCacheControl` | A few minutes for the HTML (the default is `no-cache`, which is safe but asks every time).                                  |
| `preloadMaxBytes`     | The default (5 MB). Raise it only for a file that is read many times and fits in memory.                                    |
| `spaFallback`         | `true` for a SPA. Set `false` only when every address is a file or a server route.                                          |
| `api.timeoutMs`       | The default (5 s), so a slow API does not hold a page for long.                                                             |
| `api.missingStatuses` | The default, plus any status the API uses for "not public" content.                                                         |

## Common mistakes

- **A cache rule after a broader one.** The first match wins. Put the specific rules first.
- **A RegExp written with a string.** A string is the start of the address; use a RegExp for a pattern.
- **Secrets in `env` or `securityHeaders`.** Both are in the server bundle or the response. Use public values only.
- **Setting `res.headers` in a handler for every request.** The lib does it per file variant and on error answers only; setting them
  per request makes every response rebuilt and slows the server.
- **Reading the build from disk on a request.** The build is read once at start. Add a file to the build, not to a handler.
- **Compressing at run time.** The build writes `.gz` and `.br`; the server does not compress.
- **Importing `nitro` in the app's code.** The lib's plugins use it. Keep the app's code on `@web/server` and `@web/server/config`.
- **`defineHeadRoute` with a `load` that throws on purpose** to show an error page. A throw is logged and gives the site's tags: the
  visitor never sees an error from it.
- **A route file whose params do not match the file name.** The address and the params must agree (`[postId]` and `postId`).
- **Testing the handlers through a running server in the suite.** The handlers need the Nitro bundle. Test the functions in `utils/`.

## Edge cases

- **The build is missing or broken**: `/healthz` gives `503` with the reason, the SPA fallback gives `500` for an address that needs the
  shell, and the next request tries the load again. A failed load is never kept.
- **A file bigger than `preloadMaxBytes`** (a video) is streamed from disk. It is still a `200` with the same headers.
- **`If-None-Match` with several ETags, a weak `W/` tag, or `*`** all give `304` when one matches.
- **`Accept-Encoding` with `q=0`** for brotli or gzip sends the raw file.
- **A `HEAD` request** is answered like `GET` for files and the shell. Other methods on an address that is not a file get `405` from the SPA fallback.
- **`vite dev`**: there is no build, so the server stays out of the way. Nitro answers the app addresses with the dev `index.html`
  through the renderer the app gives in `vite dev`, and `defineHeadRoute` returns the dev shell without the content's tags.
- **An address under a missing prefix**: `404` with `no-store`, never cached.

## Open points

- `apps/web` declares `nitro` in its own `package.json`, although the source does not import it. Keep it or remove it: the owner decides.

## Testing tips

- Test the pure functions in `utils/`: cache rules, variant choice, `ETag` matching, `getPathname`, the head-route response, the health
  response and the config resolution. They need no server.
- For the Vite entry, use fake Nitro and plugin contexts, as the existing tests do.
- The health-check script can be run with a fake server on the port it reads (`PORT`).
- Check a real build by hand after changing the handlers: run `dist/server`, then ask `/`, a hashed file, a missing `/assets/` file,
  `/healthz` and a bad method. The suite does not run the Nitro bundle.
