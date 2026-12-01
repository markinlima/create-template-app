# Best practices for `@shared/utils`

## Recipes from the workspaces

- **Test scripts.** Every workspace with unit tests has a `scripts/unit.ts` that calls `createTestScript({ type: "unit" })`
  and `execute()`. The package scripts call that file. Integration and end-to-end scripts reuse the same builder with their type.
- **Tests that stub globals.** Test files replace a browser global with `stubGlobal` and restore it with `unstubAllGlobals`
  after each test, so one test does not leak into the next.
- **Forms.** The tags field of the web form library uses `dedupe` on its values.
- **Environment objects.** The environment schemas of `@shared/env` run `trimStrings`, `emptyStringsToUndefined` and
  `stringsToBoolean` before they validate.
- **Generated API clients.** A script of the web app runs `encodeUrlParams` on the generated client, so a path parameter
  cannot change the requested path.

## Recommended patterns

- **Pass options as an object.** Functions take the input first and an options object second, as the repo rules say:
  `createBatches(items, { size })`, `truncate(text, { length })`.
- **Put a helper in its own file,** exported from the folder's barrel. A new subfolder needs an `index.ts` to resolve through the wildcard export.
- **Import the test entry only from tests and test scripts.** It uses Bun, so it must not reach runtime code.
- **Use `waitFor` for asynchronous checks,** with the condition that must hold. Use `conditional: true` when the value must be truthy.

## Common mistakes

- **Expecting `waitFor` to wait for a truthy value by default.** It resolves as soon as the condition does not throw, and
  returns the value as is (even `0` or `false`). Pass `conditional: true` to wait for a truthy value.
- **Using `random` or `maybe` in product code.** They are not deterministic; keep them in factories and tests.
- **Forgetting `unstubAllGlobals`.** A stubbed global stays in place for the rest of the test file.
- **Adding domain code here.** A helper that knows what a user or a post is belongs in the workspace that owns that domain.
- **Expecting `truncate` to keep `length` characters of text.** The ellipsis counts inside `length`.
- **Passing `size: 0` to `createBatches`.** It throws; check the size before calling it.

## Edge cases

- `resize` with a `to` that has no sides returns the original size. With both `width` and `height`, the result is exact, even if
  it changes the ratio.
- `replaceMentions` does not check that an id exists; the replacer decides, and `null` or `undefined` uses the fallback.
- `stringToBoolean` accepts any case (`TRUE`), but returns `false` for any other text, including `"1"`. Use `asEnum` when only the
  two literals are valid.
- `maybe` returns `null` half of the time. Do not use it where the value must be present.

## Testing tips

- Run a single area with `bun run test:unit <name>`. The argument selects the spec files whose name starts with it.
- Test the edge cases of the helpers: empty arrays, `size` of 0, values at the limit of `length`, and mentions with an invalid id.
- `waitFor` has a default timeout of one second. Raise it for slow checks instead of making the test wait without a limit.
