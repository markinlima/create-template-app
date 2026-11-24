# @shared/internationalization — AI Instructions

## What it is

The languages every app of the repo supports, defined once, and the tool that turns an app's texts into typed code. It holds **no texts**: each app writes its own, as a TypeScript object, in its own `modules/internationalization`.

- `baseLocale` and `locales` (`src/constants/locales.ts`): the locale the texts are written in, and the list every app **must** implement. Add a locale here and every app has to translate it, or its type-check and its build fail.
- `defineInternationalization({ output, strategy?, locales })` (`@shared/internationalization`): describes an app's internationalization. `locales` is typed: every supported locale is required, and every locale needs the same keys as the base locale. The keys themselves are the app's own. Join the texts of several areas (`messages/settings.ts`, `messages/auth.ts`...) with spreads inside it.
- `getParaglideOptions(config)` (`@shared/internationalization`): the options of `paraglideVitePlugin`, pointing at what the generation wrote.
- `generateInternationalization(config)` and `findMessageProblems` (`@shared/internationalization/node`, scripts and tests only): the first checks the texts, writes `<output>/project` (the inlang project and one JSON per locale) and compiles it into `<output>/paraglide`; everything in `output` is rewritten each time and git-ignored.

The compiled code gives the app a typed `m.<key>()` for each key it wrote: a key that does not exist is a type error, and a new key shows up after the next generation. Each app compiles on its own ([Paraglide's monorepo pattern 1](https://paraglidejs.com/monorepo)), so it keeps its own `strategy` and bundles only the messages it uses. The message plugin is pinned here (`@inlang/plugin-message-format`): the build never loads code from the network.

## How an app uses it

1. Declare `@shared/internationalization` and `@inlang/paraglide-js` (the Vite plugin) in the app.
2. Call `defineInternationalization` in a file of the app and export the result (`apps/web/src/modules/internationalization/internationalization.ts`).
3. Run `generateInternationalization` from a script before the type-check and the build (`apps/web/scripts/generate-internationalization.ts`, the `type:generate-messages` script), and give the Vite plugin `getParaglideOptions(config)`.

## Useful scripts

Run from `packages/shared/internationalization`: `bun run test` and `bun run lint`.

## Rules

- **Never put an app's texts here.** They live in the app, next to the code that shows them.
- Keys are `snake_case`, grouped by prefix (`settings_`, `auth_`). Texts of the base locale are pt-BR.
- Changing `locales` is a decision for the user: it makes every app translate something.
