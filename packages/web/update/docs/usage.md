# Update lib: usage

## Install

Declare the lib in the consuming workspace's `package.json`:

```json
"@web/update": "workspace:*"
```

Then run `bun install` at the repo root. The Vite plugin is in the same package, under `@web/update/vite`.

## Public API

### `@web/update` (the runtime)

| Export                 | Kind     | Purpose                                                                                         |
| ---------------------- | -------- | ----------------------------------------------------------------------------------------------- |
| `createUpdateChecker`  | function | Creates the checker: the hooks `useHasNewUpdate`, `useUpdateData`, `useUpdateState` and `check` |
| `UpdateCheckerOptions` | type     | The options of `createUpdateChecker`                                                            |
| `UpdateState`          | type     | `{ hasNewUpdate, data }`                                                                        |
| `updateFileSchema`     | Zod      | The shape of the update file: an object with a `buildId` string; other fields are kept          |
| `UpdateFileData`       | type     | The type inferred from `updateFileSchema`                                                       |
| `DEFAULT_FILE_NAME`    | constant | `"version.json"`                                                                                |
| `DEFAULT_INTERVAL_MS`  | constant | `300000` (5 minutes)                                                                            |
| `BUILD_ID_ENV_NAME`    | constant | `"VITE_BUILD_ID"`, the env the plugin defines                                                   |

### `@web/update/vite` (the Vite plugin)

| Export                       | Kind     | Purpose                                                                                          |
| ---------------------------- | -------- | ------------------------------------------------------------------------------------------------ |
| `updateChecker`              | function | The Vite plugin: defines the build id, writes the file in the client build, and serves it in dev |
| `UpdateCheckerPluginOptions` | type     | Options of `updateChecker` (`fileName`, `buildId`, `content`)                                    |
| `createBuildId`              | function | The id of a build: the time, in milliseconds, as a string                                        |

### `updateChecker(options?)`

| Option     | Type                                                | Default           | Meaning                                                                    |
| ---------- | --------------------------------------------------- | ----------------- | -------------------------------------------------------------------------- |
| `fileName` | `string`                                            | `"version.json"`  | The file written into the build. A leading slash is ignored                |
| `buildId`  | `string`                                            | `createBuildId()` | The build id. The app passes the one it created for the build              |
| `content`  | `(context: { buildId }) => Record<string, unknown>` | none              | Fields written into the file, besides `buildId` (which cannot be replaced) |

### `createUpdateChecker(options)`

| Option                      | Type       | Default            | Meaning                                                                                  |
| --------------------------- | ---------- | ------------------ | ---------------------------------------------------------------------------------------- |
| `currentBuildId`            | `string`   | required           | The id of the build this code was made with (the `VITE_BUILD_ID` of the plugin)          |
| `fileName`                  | `string`   | `"version.json"`   | The file asked for at the root of the site                                               |
| `intervalMs`                | `number`   | `300000`           | How often a tab asks, in milliseconds                                                    |
| `schema`                    | Zod schema | `updateFileSchema` | The shape of the file. An extension of `updateFileSchema` types the fields the app added |
| `treatPreloadErrorAsUpdate` | `boolean`  | `true`             | Whether a lazy chunk that fails to load counts as an update                              |

It returns:

| Member              | Use                                                                           |
| ------------------- | ----------------------------------------------------------------------------- |
| `useHasNewUpdate()` | `boolean`: a newer build was published, or a lazy chunk is gone               |
| `useUpdateData()`   | The file as published at the last check, or `null` before the first one       |
| `useUpdateState()`  | Both values as one object, re-rendering only when one of them changes         |
| `check()`           | Asks for the file now; returns a promise that resolves when the check is done |

## Examples

### Add the plugin to the Vite config

```ts
// vite.config.ts
import { createBuildId, updateChecker } from "@web/update/vite";

const buildId = createBuildId();

export default defineConfig({
  plugins: [updateChecker({ buildId })],
  // the same buildId goes to the code, through the env the plugin defines
});
```

The app creates the id once per Vite run and passes it to the plugin, so the file and the code carry the same one.

### Create the checker once, in a file of its own

```ts
// lib/update/update.ts
import { createUpdateChecker } from "@web/update";

export const { useHasNewUpdate, useUpdateData, useUpdateState, check } = createUpdateChecker({
  currentBuildId: import.meta.env.VITE_BUILD_ID,
});
```

`VITE_BUILD_ID` is defined by the plugin. The app stops with a clear error when it is missing (as its own module does).

### Show a notice when a new build exists

```tsx
import { useHasNewUpdate } from "@/lib/update/update";

function UpdateNotice() {
  const hasNewUpdate = useHasNewUpdate();

  if (!hasNewUpdate) {
    return null;
  }

  return <button onClick={() => window.location.reload()}>Atualizar</button>;
}
```

The notice is the app's own. This example is a placeholder for the app's popup.

### Check now, for example when the user asks

```ts
await check();
```

### Add fields to the file, and type them

```ts
// vite.config.ts
updateChecker({ buildId, content: () => ({ version: "1.4.0" }) });

// lib/update/update.ts
import { createUpdateChecker, updateFileSchema } from "@web/update";
import { z } from "zod";

const updateSchema = updateFileSchema.extend({ version: z.string() });

export const { useUpdateData } = createUpdateChecker({
  currentBuildId: import.meta.env.VITE_BUILD_ID,
  schema: updateSchema,
});
```

A file without the `version` field does not match the schema, so it is never an update.
