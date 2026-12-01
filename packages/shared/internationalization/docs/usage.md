# Usage of `@shared/internationalization`

## Install

An app that uses it declares both packages, the shared one and the compiler used by its Vite plugin:

```json
"dependencies": {
  "@shared/internationalization": "workspace:*",
  "@inlang/paraglide-js": "catalog:"
}
```

## Exports

| Import path                         | What it provides                                                                                                                                                                                                                            |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@shared/internationalization`      | `baseLocale`, `locales`, `Locale`, `defineInternationalization`, `getParaglideOptions`, `createInlangSettings`, and the types `InternationalizationOptions`, `InternationalizationConfig`, `LocalesMessages`, `Messages`, `LocaleStrategy`. |
| `@shared/internationalization/node` | `generateInternationalization`, `findMessageProblems`. For scripts and tests only; they write files and use the compiler.                                                                                                                   |

## Describe the app

Call `defineInternationalization` in one file of the app and export the result:

```ts
import { defineInternationalization } from "@shared/internationalization";

export const internationalization = defineInternationalization({
  output: "./src/gen/i18n",
  locales: {
    "pt-BR": { title: "Oi" },
    en: { title: "Hi" },
  },
});
```

- `output` is the folder, from the root of the app, where everything is generated. It loses a trailing slash.
- `locales` is typed: every supported locale is required, and every locale must have the same keys as the base locale.
- `strategy` is optional. Its default is `["localStorage", "preferredLanguage", "baseLocale"]`.

To join several areas, spread them inside `locales`:

```ts
locales: {
  "pt-BR": { ...settingsMessages["pt-BR"], ...authMessages["pt-BR"] },
  en: { ...settingsMessages.en, ...authMessages.en },
},
```

## Generate

Run `generateInternationalization` from a script, before the type-check and the build:

```ts
import { generateInternationalization } from "@shared/internationalization/node";

import { internationalization } from "../src/modules/internationalization/internationalization";

await generateInternationalization(internationalization);
```

- It checks the texts first (`findMessageProblems`) and throws, before writing anything, when a problem is found.
- It rewrites `<output>/project` (the messages and the inlang project) and compiles `<output>/paraglide`.
- `cwd` (optional) is the folder `output` is relative to. It defaults to the current directory.

`findMessageProblems({ locales })` returns one line per problem, or an empty list. Problems include: a missing locale, a missing
key, an extra key, an empty message, and a locale that is not supported.

## Vite plugin

Pass the options of the plugin from `getParaglideOptions`:

```ts
import { paraglideVitePlugin } from "@inlang/paraglide-js";
import { getParaglideOptions } from "@shared/internationalization";

import { internationalization } from "./src/modules/internationalization/internationalization";

paraglideVitePlugin(getParaglideOptions(internationalization));
```

`getParaglideOptions` returns the project file, the output folder, the strategy and `emitTsDeclarations: true`.

## Use the messages

The compiled code gives a typed function per key. Import it from the generated folder:

```ts
import { m } from "@/gen/i18n/paraglide/messages";

m.title();
```

The import path depends on the app's `output` and path alias. In `apps/web` the generated code is under `src/gen/i18n`.

## Helpers

| Helper                            | Use                                                                                              |
| --------------------------------- | ------------------------------------------------------------------------------------------------ |
| `baseLocale`, `locales`, `Locale` | The shared locales, for code that needs the list (a language switcher).                          |
| `createInlangSettings`            | Builds the `settings.json` of an inlang project. Used by the generation; rarely needed directly. |
