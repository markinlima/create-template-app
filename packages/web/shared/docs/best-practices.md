# Web shared lib: best practices

## How the apps use it

- `apps/web` imports `getRandomItem` from `@web/shared/utils` (the splash screen and an error preset).
- `@web/form` takes `beautifyCents` and `beautifyBytes` for its fields, and `dayjs` for the relative date picker.
- `@web/ui` takes `useIsMobile` for the sidebar. `@web/infinite-list` takes `useElementSize` for its scroll root.
- No consumer imports `@web/shared/infinite-data` yet. The helpers are ready for the features that use an infinite list.

## Recipes

### Format a value once, in the component that shows it

Call a formatter where the text is rendered, with the value the API gave. Do not store the formatted string in the cache: it is harder to
test and cannot change with the locale.

```ts
beautifyCents(product.priceInCents); // "R$ 19,99"
```

### Keep the layout decision in one hook

Read `useIsMobile()` once in the layout, and pass `isMobileLayout` down. A component that checks the window width on its own repeats the
breakpoint and can disagree with the layout.

### Close a dialog and run one action

```tsx
const [isOpen, { open, close }] = useDisclosure(false, { onClose: resetForm });
```

The callback runs only when the state really changes, so a second `close()` call does nothing.

### Patch the cache after a mutation, then let the next fetch confirm it

After a successful change, update the cache with `updateQueryData` so the screen changes at once. Use `findQueryData` first when the
mutation removes the item and the screen needs its data (for example, which collection it belonged to).

### Pick the matching key

- `entity: "Post"` patches every cache of the `Post` entity, the lists and the single items.
- `queryKey: ["Post", { operationId: "list-posts" }]` narrows it to one operation.
- `exact: true` matches only the key given, not the keys that start with it.

Keep `exact` off unless a key is a prefix of another that must not change.

### Use `safer` for a call that may throw

```ts
const { success, data } = safer(() => JSON.parse(text));
```

It returns the callback's result, or `null` with the error. It keeps the code flat, but it does not replace a real error path for a
call that must report failures.

## Recommended configuration

This lib has no configuration. The options are the arguments of each function:

| Function              | Recommendation                                                                             |
| --------------------- | ------------------------------------------------------------------------------------------ |
| `deleteItemFromPages` | Keep `stopAfterFirstMatch` on (the default) for a delete, so one click removes one item.   |
| `updateQueryData`     | Keep `stopAfterFirstMatch` on unless `where` can match several items that must all change. |
| `beautifyBytes`       | Pass `decimals` only when a screen needs a different precision (the default is 2).         |
| `beautifyTime`        | Keep `hideHoursIfZero` on for media players; turn it off for a fixed-width display.        |

## Common mistakes

- **Importing `dayjs` directly where a relative time is shown.** Only the import from `@web/shared/lib` sets the `pt-br` locale and the
  relative-time plugin. Import `dayjs` from the lib.
- **Formatting a size above 1023 GB.** `beautifyBytes` stops at `GB`; a bigger value gets the text `undefined` as its unit. Format a
  size that large in the app.
- **Passing a negative size to `beautifyBytes`.** The result is `NaN undefined`. Check the value first.
- **Passing a negative time to `beautifyTime`.** It throws. Check the value first, or use `safer`.
- **Using `getRandomItem` on an empty list.** It returns `undefined`, although its type says `T`. Check the length first.
- **Using `useFullscreen` without a ref for an element.** With no ref it takes the whole page, not the element you meant.
- **Changing the cache with a key that is too wide.** `["Post"]` matches every `Post` cache, including caches of other shapes. The helpers
  skip the caches that do not fit the `where`, but a narrower key is faster and clearer.
- **Writing `where` that reads a field the cache does not have.** The helpers catch the error and treat the cache as not matching.
  A missing item then looks like "nothing changed". Test the `where` with the real cache shape.
- **Calling `detectPlatform` or `useIsMobile` on the server.** They read `navigator` and `window`. Call them in the browser only.

## Edge cases

- **`formatTimeAgo` with a future moment** gives `"agora mesmo"`.
- **`calculateDaysSince` with a past or future moment** gives the absolute number of days, rounded up. It is never negative.
- **`stringToDeterministicNumber`** gives the same number on every device and every run, so it can pick a stable variant for a user id.
- **`useElementSize` with no element** gives zero width and height until an element is there.
- **`useDisclosure` with the same state** (`open()` on an open dialog) does not call the callbacks.
- **`updateQueryData` with a cache that is not infinite data or a list** is changed only when `where` matches it as a single item.

## Testing tips

- The pure functions in `utils/` are the easy part: test them with plain values, including the empty and the zero cases.
- For the infinite-data helpers, build a `QueryClient`, set the cache with the shape the feature uses, run the helper, and read the cache
  back. Cover a plain list, an infinite list and a single item under the same key.
- Hooks that need a DOM (`useFullscreen`, `useElementSize`, `useIsMobile`) are not covered by the suite. Test them in the app or the
  browser when they change.
- `beautifyCents`, `beautifyBytes` and the `pt-BR` text depend on the runtime's `Intl`. Check the expected text with the same runtime.
