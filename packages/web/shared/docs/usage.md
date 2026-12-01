# Web shared lib: usage

## Install

Declare the lib in the consuming workspace's `package.json`:

```json
"@web/shared": "workspace:*"
```

Then run `bun install` at the repo root. Import from the entry you need, not from the package root (there is none).

## Public API

### `@web/shared/utils`

| Export                                             | Kind     | Purpose                                                                   |
| -------------------------------------------------- | -------- | ------------------------------------------------------------------------- |
| `beautifyBytes(bytes, decimals?)`                  | function | A size in bytes, with the biggest unit that fits (`Bytes` to `GB`)        |
| `beautifyCents(cents)`                             | function | An amount in cents, as reais: `"R$ 19,99"`                                |
| `beautifyNumber(number)`                           | function | A number in the compact form: `"1.2K"`                                    |
| `beautifyTime(seconds, options?)`                  | function | A time in seconds: `"01:01"` or `"01:01:01"`                              |
| `BeautifyTimeOptions`                              | type     | Options of `beautifyTime` (`hideHoursIfZero`)                             |
| `calculateDaysSince(date)`                         | function | Whole days between a date and now, rounded up                             |
| `formatTimeAgo(date)`                              | function | `"há 2 horas"` in Portuguese, or `"agora mesmo"` for a future moment      |
| `getRandomItem(items)`                             | function | A random item of a list                                                   |
| `getRandomNumber(limit)`                           | function | A random integer from 0 up to, not including, `limit`                     |
| `safer(callback)`                                  | function | Runs a callback and returns `{ success, data, error }`                    |
| `SaferResult`                                      | type     | The result of `safer`                                                     |
| `sleep(ms)`                                        | function | A promise that resolves after `ms` milliseconds                           |
| `stringToDeterministicNumber(input, { min, max })` | function | The same string always gives the same integer in the range                |
| `StringToDeterministicNumberOptions`               | type     | Options of `stringToDeterministicNumber`                                  |
| `detectPlatform()`                                 | function | `"android"`, `"iphone"`, `"linux"`, `"macos"`, `"windows"` or `"unknown"` |
| `Platform`                                         | type     | The union of the platform names                                           |

### `@web/shared/hooks`

| Export                                                                                   | Kind  | Purpose                                                                    |
| ---------------------------------------------------------------------------------------- | ----- | -------------------------------------------------------------------------- |
| `useDisclosure(initial?, callbacks?)`                                                    | hook  | Open and closed state, with `open`, `close` and `toggle`                   |
| `useToggle(initial?, onToggle?)`                                                         | hook  | A boolean, with `toggle` and `setToggle`                                   |
| `useFullscreen(ref?)`                                                                    | hook  | Fullscreen for an element (or the page), with `enter`, `exit` and `toggle` |
| `useElementSize(ref)`                                                                    | hook  | The size of an element, kept up to date                                    |
| `useIsMobile()`                                                                          | hook  | `{ isMobileDevice, isMobileLayout }`, updated on resize                    |
| `DisclosureCallbacks`, `ElementSize`, `FullscreenRef`, `VendorDocument`, `VendorElement` | types | The types the hooks use                                                    |

### `@web/shared/lib`

| Export  | Kind  | Purpose                                                                                   |
| ------- | ----- | ----------------------------------------------------------------------------------------- |
| `dayjs` | value | `dayjs` with the `relativeTime` plugin and the `pt-br` locale set. Importing it sets them |

### `@web/shared/infinite-data`

| Export                         | Kind     | Purpose                                                                                 |
| ------------------------------ | -------- | --------------------------------------------------------------------------------------- |
| `addItemToFirstPage(options)`  | function | Puts a new item first in every cached list under a key                                  |
| `AddItemToFirstPageOptions`    | type     | Options of `addItemToFirstPage`                                                         |
| `deleteItemFromPages(options)` | function | Removes the matching items from the cached lists, and removes the matching single items |
| `DeleteItemFromPages`          | type     | Options of `deleteItemFromPages`                                                        |
| `findQueryData(options)`       | function | Finds the first item that matches in the caches under a key                             |
| `FindQueryDataOptions`         | type     | Options of `findQueryData`                                                              |
| `updateQueryData(props)`       | function | Changes the matching items in place (Immer), in every cache under a key or entity       |
| `updateQueryCache`             | function | Alias of `updateQueryData`                                                              |
| `UpdateQueryDataProps`         | type     | Props of `updateQueryData`                                                              |
| `flatUseQueryData(data)`       | function | Joins the items of every page into one list, for `select`                               |
| `select`                       | function | Alias of `flatUseQueryData`                                                             |

## Examples

### Format values in a screen

```ts
import { beautifyBytes, beautifyCents, formatTimeAgo } from "@web/shared/utils";

beautifyBytes(1536); // "1.5 KB"
beautifyCents(1999); // "R$ 19,99"
formatTimeAgo(post.createdAt); // "há 2 horas"
```

### Toggle and disclosure

```tsx
import { useDisclosure, useToggle } from "@web/shared/hooks";

const [isOpen, { open, close }] = useDisclosure(false, { onClose: reset });
const [isOn, toggle] = useToggle();
```

### Fullscreen for a player

```tsx
import { useFullscreen } from "@web/shared/hooks";

const playerRef = useRef<HTMLDivElement>(null);
const [isFullscreen, enter, exit, toggle] = useFullscreen(playerRef);
```

### Patch a cached list after a mutation

```ts
import { updateQueryData } from "@web/shared/infinite-data";

updateQueryData<Post>({
  queryClient,
  entity: "Post",
  where: (post) => post.id === postId,
  set: (post) => {
    post.liked = true;
  },
});
```

`updateQueryData` returns `{ affectedCount }`. The `entity` is an API tag from `@shared/routes`; `"Post"` in these examples is a placeholder.

### Read a cached item before it is removed

`"Post"` is a placeholder tag, as above.

```ts
import { deleteItemFromPages, findQueryData } from "@web/shared/infinite-data";

const post = findQueryData<Post>({
  queryClient,
  queryKey: ["Post"],
  where: (item) => item.id === postId,
});

deleteItemFromPages<Post>({
  queryClient,
  queryKey: ["Post"],
  where: (item) => item.id === postId,
});
```

### Use the `dayjs` setup

```ts
import { dayjs } from "@web/shared/lib";

dayjs("2026-01-01").fromNow();
```
