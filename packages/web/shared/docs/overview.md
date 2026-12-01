# Web shared lib: overview

`@web/shared` is the set of small, generic helpers that the web app and the other web packages share: formatters, random helpers,
React hooks, the `dayjs` setup and the helpers that keep the TanStack Query cache in step with the API.

## The problem it solves

- The same formatter (a price, a size, a time ago) was written again in each screen. One copy here keeps the text and the format the same.
- The same hook (a size, a breakpoint, a toggle, fullscreen) was written again in each component.
- The cache of an infinite list has a shape (pages, cursors) that every feature had to patch by hand after a change.

## What it does

- **Formatters**: sizes in bytes, prices in cents (in reais), numbers in the compact form, times in `mm:ss` or `hh:mm:ss`, and time since a
  moment in Portuguese.
- **Random helpers**: a random item of a list, a random integer, and a hash that turns a string into a stable number in a range.
- **Safe calls**: `safer` runs a function and returns `{ success, data, error }` instead of throwing.
- **Platform**: `detectPlatform` tells the visitor's platform from the user agent.
- **Hooks**: a disclosure (open and close), a boolean toggle, fullscreen for an element, the size of an element, and whether the layout is the mobile one.
- **`dayjs`**: the library with the relative-time plugin and the `pt-br` locale already set.
- **Infinite data**: helpers that add, change, find and remove items in the cached lists of the API.

## What it does NOT do

- It has no components and no styles. UI belongs to `@web/ui`.
- It does not know the app: no API client, no routes, no env, no toasts. The app passes what the code needs.
- It does not format for other locales. The prices and the relative times are Brazilian Portuguese, on purpose.
- It does not call the API. The infinite-data helpers only change the cache the app already has.

## Where it sits

| Aspect     | Value                                                                                                                  |
| ---------- | ---------------------------------------------------------------------------------------------------------------------- |
| Scope      | `packages/web/*`: frontend-only, generic code. Imported by `apps/web` and by other `@web/*` libs                       |
| Entries    | `@web/shared/utils`, `@web/shared/hooks`, `@web/shared/lib` (`dayjs`), `@web/shared/infinite-data`                     |
| Depends on | `@shared/routes` (the API types used by the infinite-data helpers), `dayjs`, `react`, `immer`, `@tanstack/react-query` |
| Runtime    | The browser and React. The formatters and random helpers are also pure and run anywhere                                |

The `infinite-data` entry is apart on purpose: an app that does not use it does not take Immer and TanStack Query.

## Layout of the code

- Four entries, each with an `index.ts` that only exports: `utils/`, `hooks/`, `lib/` (the `dayjs` setup) and `utils/infinite-data/`
  (exported as its own entry).
- `utils/` is grouped by concern: formatters, random, fullscreen, mobile, and infinite-data.
- `hooks/` holds one hook per file (toggles in their own folder); `types/` and `constants/` hold what the hooks and utils share.
- One function per file, with its test beside it.

## Vocabulary

- **Entry**: one of the four import paths (`utils`, `hooks`, `lib`, `infinite-data`).
- **Entity**: the name of an API resource in the cache, such as `Post` (an `OpenApiTag`).
- **Infinite data**: a query cache that holds pages (`pages`) from `useInfiniteQuery`.
- **Plain list**: a query cache that holds `items` from one request.
- **Single item**: a query cache that holds one object.
- **Exact key**: a key that matches only the given key, not the keys that start with it.
