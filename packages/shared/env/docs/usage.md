# Usage of `@shared/env`

## Install

Declare the workspace in the consumer's `package.json`:

```json
"dependencies": {
  "@shared/env": "workspace:*"
}
```

## Import paths

The package export is a wildcard: `@shared/env/<folder>` resolves to that folder's `index.ts`.

| Import path           | What it provides                                                                                            |
| --------------------- | ----------------------------------------------------------------------------------------------------------- |
| `@shared/env/backend` | `backendEnvSchema`, `databaseEnvSchema`, `storageEnvSchema`                                                 |
| `@shared/env/web`     | `webEnvSource`, `buildEnvSchema`, `clientEnvSchema`, `serverEnvSchema`, `sentryEnvSchema`, `umamiEnvSchema` |
| `@shared/env/utils`   | `formatEnvVariables`                                                                                        |

## Backend: parse the environment at startup

```ts
import { backendEnvSchema } from "@shared/env/backend";

export const env = backendEnvSchema.parse(process.env);
```

`backendEnvSchema` is the backend variables (port, auth secret and URL, CORS origins, optional Sentry, migrations flag)
combined with `databaseEnvSchema` (`DATABASE_URL`). A missing or invalid variable throws here, at startup.

For a worker or a script that needs only the database, parse with `databaseEnvSchema`:

```ts
import { databaseEnvSchema } from "@shared/env/backend";

export const env = databaseEnvSchema.parse(process.env);
```

`storageEnvSchema` holds the S3 connection (access key, secret, region, endpoint). It does not name buckets; each app does.

## Web: three schemas for three runtimes

| Schema            | Where it is parsed                            | Gets                                                  |
| ----------------- | --------------------------------------------- | ----------------------------------------------------- |
| `clientEnvSchema` | The browser, against `import.meta.env`        | The public `VITE_` variables the browser needs        |
| `serverEnvSchema` | The server bundle                             | The public `VITE_` variables only, no build-only ones |
| `buildEnvSchema`  | The Vite config, against the loaded env files | Every web variable, build-only ones included          |

```ts
import { clientEnvSchema } from "@shared/env/web";

export const clientEnv = clientEnvSchema.parse({
  ...import.meta.env,
  VITE_BUILD_ID: import.meta.env.VITE_BUILD_ID,
});
```

`buildEnvSchema` and `serverEnvSchema` are parsed in the Vite config. The build reads `VITE_FRONTEND_URL`, `ANALYZE_BUNDLE`
and `COMPRESS_BUNDLE` from its result.

## Web: the variables

| Variable                                                                       | Type and default                              | Build-only |
| ------------------------------------------------------------------------------ | --------------------------------------------- | ---------- |
| `VITE_FRONTEND_URL`                                                            | URL, required                                 | no         |
| `VITE_API_URL`                                                                 | URL, required                                 | no         |
| `VITE_WEB_VERSION`                                                             | string, default `"0.0.0"`                     | no         |
| `VITE_API_VERSION`                                                             | string, default `"1"`                         | no         |
| `VITE_USER_NODE_ENV`                                                           | string, default `"production"`                | no         |
| `VITE_DEBUG_MODE`                                                              | boolean, default `false`                      | no         |
| `VITE_BUILD_ID`                                                                | string, optional                              | no         |
| `ANALYZE_BUNDLE`                                                               | boolean, default `false`                      | yes        |
| `COMPRESS_BUNDLE`                                                              | boolean, default `true`                       | yes        |
| `VITE_SENTRY_DSN`, `VITE_SENTRY_URL`, `VITE_SENTRY_ORG`, `VITE_SENTRY_PROJECT` | optional                                      | no         |
| `SENTRY_AUTH_TOKEN`                                                            | optional                                      | yes        |
| `VITE_UMAMI_WEBSITE_ID`, `VITE_UMAMI_URL`                                      | optional                                      | no         |
| `VITE_UMAMI_TRACKER_SCRIPT_NAME`                                               | string, default `"script.js"`                 | no         |
| `VITE_UMAMI_COLLECT_API_ENDPOINT`                                              | path starting with `/`, default `"/api/send"` | no         |

## Utilities

`formatEnvVariables` is the format step used by every exported schema. Use it when you wrap your own schema:

```ts
import { formatEnvVariables } from "@shared/env/utils";
import z from "zod";

const schema = z.preprocess(formatEnvVariables, z.object({ FEATURE_FLAG: z.boolean().default(false) }));
```

It throws when the input is not an object.
