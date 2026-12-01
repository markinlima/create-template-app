# Best practices for `@shared/internationalization`

## Recipes from the app

- **Texts in areas.** `apps/web` keeps one file per area of messages (settings, languages...), each with a `pt-BR` and an `en`
  object, and joins them with spreads in its `defineInternationalization` call.
- **Generated code is not committed.** The output folder is git-ignored, and the generation script runs before the type-check and the build.
- **One compile per app.** Each app compiles its own messages with its own `strategy`, so it bundles only the messages it uses.
- **Use `m.<key>()` in components.** Keys that do not exist are type errors, so a typo does not reach the browser.

## Recommended configuration

- Keep the base locale (`pt-BR`) as the source of the keys. Write the keys there first, then translate.
- Use `snake_case` keys, grouped by a prefix that names the area (`settings_title` in the settings file, `language_english` in the languages file).
- Keep the default strategy unless the app has a reason to change it. It remembers the choice of the user, then uses the
  browser language, then the base locale.
- Run `generateInternationalization` in a script of the app (`type:generate-messages`, for example) and call it before
  `ts:check` and `build`.

## Adding a key

1. Add it to the base locale, in the area's file of the app.
2. Add the same key to every other locale. A missing key is a type error and a generation error.
3. Regenerate (the generation script), then use `m.<key>()`.

## Adding a locale

1. Add it to `locales` in this package. This is a project decision: ask the user first.
2. Every app must then translate every message to it. Each app fails its type-check and its generation until it does.
3. Run the generation in each app and fix the reported problems.

## Common mistakes

- **Putting texts here.** This package holds only the locales and the tools. Texts belong to the app.
- **Editing the generated folder.** It is rewritten on every generation. Change the source messages instead.
- **Forgetting the spread.** An area's messages do not reach `locales` unless they are spread into it.
- **Empty messages.** A blank text is reported by `findMessageProblems`. A message that is only spaces counts as empty.
- **Changing `output` without the import paths.** The `m` import and the Vite plugin both depend on the folder.

## Edge cases

- `defineInternationalization` removes trailing slashes from `output`, but it does not check that the folder exists.
- `generateInternationalization` deletes `<output>/project` before it writes. Do not keep hand edits there.
- A locale in the messages that the package does not support is reported as a problem, not ignored.

## Testing tips

- The package tests run with `bun test`. They need no service and no `.env.test`.
- To check an app's texts without compiling, call `findMessageProblems` with the app's `locales` in a test.
- Test each new key through the type-check. A missing translation fails `ts:check` before any unit test runs.
