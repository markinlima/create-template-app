# Web server lib: usage

## Install

Declare the lib in the consuming workspace's `package.json`:

```json
"@web/server": "workspace:*"
```

Then run `bun install` at the repo root.

## Public API

The lib has three entries.

### `@web/server` (the app's `server/` code)

| Export                   | Kind     | Purpose                                                                           |
| ------------------------ | -------- | --------------------------------------------------------------------------------- |
| `defineWebServer`        | function | Gives the types to the config (`server/web-server.config.ts`, its default export) |
| `defineHeadRoute`        | function | A page whose tags come from data: its default export is the route                 |
| `getShell`               | function | The `index.html` of the build, or `undefined` when it has none                    |
| `WebServerConfig`        | type     | The config of the app                                                             |
| `ApiConfig`              | type     | The `api` part of the config                                                      |
| `CacheRule`              | type     | One cache rule                                                                    |
| `DefineHeadRouteOptions` | type     | The options of `defineHeadRoute` (`params`, `load`, `tags`, ...)                  |
| `HeadRouteLoadContext`   | type     | What `load` receives (`params` and `api`)                                         |
| `ApiClient`              | type     | The client `load` uses to ask the API                                             |

### `@web/server/config` (the config and the server envs)

| Export            | Kind     | Purpose                                                                                  |
| ----------------- | -------- | ---------------------------------------------------------------------------------------- |
| `defineWebServer` | function | The same function as in the main entry, for a config that must not import the main entry |
| `getServerEnv`    | function | Reads the envs the app gave to `webServer({ env })`. Throws when there are none          |

### `@web/server/vite` (the Vite side)

| Export                   | Kind     | Purpose                                                                                      |
| ------------------------ | -------- | -------------------------------------------------------------------------------------------- |
| `webServer`              | function | Returns the Nitro plugins and the web server plugin, in the order the server needs           |
| `webServerModule`        | function | The web server as a Vite plugin with a Nitro module, for an app that keeps its own `nitro()` |
| `WebServerOptions`       | type     | `webServer` options: `nitro`, `env`, `config`                                                |
| `WebServerModuleOptions` | type     | `webServerModule` options: `config`                                                          |

### `webServer(options?)`

| Option   | Type                      | Default                         | Meaning                                                                                                                                                    |
| -------- | ------------------------- | ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `nitro`  | `NitroPluginConfig`       | the server's defaults           | The Nitro options of the app (`serverDir`, `output`, `compressPublicAssets`, `renderer`...). Set keys win over the defaults; `undefined` keeps the default |
| `env`    | `Record<string, unknown>` | none                            | Public envs copied into the server bundle for `getServerEnv()`. JSON values only                                                                           |
| `config` | `string`                  | `"server/web-server.config.ts"` | The config file, from the root of the app                                                                                                                  |

The defaults of Nitro are the Bun preset, `serveStatic: false` and `renderer: false`.

### `defineWebServer(config)` options

| Option                | Type                                                     | Default          | Meaning                                                                                                                      |
| --------------------- | -------------------------------------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `securityHeaders`     | `Record<string, string> \| () => Record<string, string>` | `{}`             | Sent with every response. A function runs once, when the server starts                                                       |
| `cacheRules`          | `CacheRule[]`                                            | `[]`             | `Cache-Control` by address. The first match wins. A string matches the start of the address; a RegExp is tested on all of it |
| `defaultCacheControl` | `string`                                                 | `"no-cache"`     | For an address no rule matches                                                                                               |
| `notFoundPrefixes`    | `string[]`                                               | `["/assets/"]`   | A missing file under these prefixes is a `404` with `no-store`, not the shell                                                |
| `preloadMaxBytes`     | `number`                                                 | `5242880` (5 MB) | A file up to this size is kept in memory; a bigger one is streamed from disk                                                 |
| `spaFallback`         | `boolean`                                                | `true`           | Addresses that are not files get the `index.html`                                                                            |
| `api`                 | `ApiConfig`                                              | none             | The API that `defineHeadRoute` asks. Without it, a call fails and the page gets the site's tags                              |

`ApiConfig`:

| Field             | Type                     | Default           | Meaning                                                          |
| ----------------- | ------------------------ | ----------------- | ---------------------------------------------------------------- |
| `url`             | `string \| () => string` | required          | The address of the API. A function runs when the server needs it |
| `version`         | `string \| () => string` | none              | Sent as `x-api-version`                                          |
| `headers`         | `Record<string, string>` | `{}`              | Sent with every call                                             |
| `timeoutMs`       | `number`                 | `5000`            | Time to wait before giving up                                    |
| `missingStatuses` | `number[]`               | `[401, 403, 404]` | Statuses for content a visitor cannot read; they are not logged  |

### `defineHeadRoute({ params, load, tags, ... })`

| Option         | Type                                     | Default                  | Meaning                                                                                              |
| -------------- | ---------------------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------- |
| `params`       | Zod schema                               | required                 | Checks the params of the address. A failure gives the page the site's tags                           |
| `load`         | `(context) => Promise<TContent \| null>` | required                 | Gives the content, or `null` when there is nothing to show. A throw is logged and gives `null`       |
| `tags`         | `(content) => Partial<HeadTags>`         | required                 | The tags of the page from its content                                                                |
| `indexable`    | `boolean`                                | `false`                  | Whether search engines may index the page. When `false`, the answer has an `x-robots-tag` header too |
| `cacheControl` | `string`                                 | `"public, max-age=3600"` | `Cache-Control` of a page with content. A page with nothing to show is never cached                  |
| `fallbackTags` | `Partial<HeadTags>`                      | a `noindex` tag          | The tags of a page with nothing to show                                                              |

`context` has `params` (checked) and `api` (an `ApiClient`). `api.get(path, schema)` returns the parsed answer, or `null`.

## Examples

### The Vite config

```ts
// vite.config.ts
import { webServer } from "@web/server/vite";

export default defineConfig({
  plugins: [
    webServer({
      env: { VITE_API_URL: env.VITE_API_URL },
      nitro: {
        serverDir: "./server",
        output: { dir: OUT_DIR, publicDir: clientOutDir },
      },
    }),
  ],
});
```

Give only public values in `env`. They end up in the server bundle.

### The config of the app

```ts
// server/web-server.config.ts
import { defineWebServer } from "@web/server/config";

import { serverEnv } from "./constants/server-env";

export default defineWebServer({
  securityHeaders: { "X-Content-Type-Options": "nosniff" },
  cacheRules: [
    { match: "/assets/", cacheControl: "public, max-age=31536000, immutable" },
    { match: /^\/(images|videos)\//, cacheControl: "public, max-age=86400" },
  ],
  defaultCacheControl: "public, max-age=300",
  api: {
    url: () => serverEnv.VITE_API_URL,
  },
});
```

`serverEnv` is the value from `getServerEnv()` (see the next example). The values are placeholders.

### Read the envs in server code

```ts
// server/constants/server-env.ts
import { getServerEnv } from "@web/server/config";

export const serverEnv = getServerEnv<{ VITE_API_URL: string }>();
```

### A page whose tags come from data

```ts
// server/routes/posts/[postId].ts
import { defineHeadRoute } from "@web/server";
import { buildMeta } from "@web/seo/head";
import { z } from "zod";

const postSchema = z.object({ title: z.string(), summary: z.string() });

export default defineHeadRoute({
  params: z.object({ postId: z.string().min(1) }),
  load: ({ params, api }) => api.get(`/posts/${params.postId}`, postSchema),
  tags: (post) => buildMeta({ title: post.title, description: post.summary }),
  indexable: true,
});
```

The route path, the API path and the schema are placeholders. The file name has the shape of the address (`[postId]`).

### Read the build's shell in a handler

```ts
import { getShell } from "@web/server";

const shell = await getShell(); // string | undefined
```

## Health check

The server answers `GET /healthz`:

| Case                                               | Answer                   |
| -------------------------------------------------- | ------------------------ |
| The build is loaded, with `index.html`             | `200` with the body `ok` |
| The build has no `index.html`, or cannot be loaded | `503` with the reason    |

The image's `HEALTHCHECK` runs the `health-check` script that the build copies into the output folder. It asks `/healthz` on the port
in `PORT` (default `5173`) and exits `0` or `1`.
