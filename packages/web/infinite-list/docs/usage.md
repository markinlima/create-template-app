# @web/infinite-list usage

## Install

Declare the lib in the app's `package.json` as a workspace dependency, then run
`bun install` at the root:

```json
"@web/infinite-list": "workspace:*"
```

## Import

```tsx
import {
  InfiniteListScroll,
  SimpleInfiniteList,
  VirtualInfiniteList,
  useInfiniteListScrollContext,
} from "@web/infinite-list";
import type {
  InfiniteListData,
  InfiniteListSlots,
  KeyboardNavigationKeys,
  RenderItemProps,
} from "@web/infinite-list";
```

## Feed the list from a paged query

Both lists take the same data and state props. Feed them from a paged query:

| Prop                   | From the query                                              |
| ---------------------- | ----------------------------------------------------------- |
| `data`                 | the items of all loaded pages (`T[] \| undefined`)          |
| `isLoadingInitialData` | true while the first page loads                             |
| `isFetchingNextPage`   | the query's `isFetchingNextPage` (not `isFetching`)         |
| `isNextPageAvailable`  | there is another page after the loaded ones                 |
| `isNextPageError`      | fetching the next page failed (optional, default `false`)   |
| `onScrollNearEnd`      | start fetching the next page here                           |
| `getItemKey`           | a stable key of an item (optional; falls back to the index) |

`isFetchingNextPage` must come from the query's `isFetchingNextPage`. `isFetching`
is also true on a background refetch, such as a window focus, and would pause the
trigger, hide a page error and mark the list busy while no page loads.

## Slots

The visual parts are slots: render functions, called with props. A slot can use
hooks, and an inline arrow function does not remount the rows.

| Slot                   | Called with                                  | Shown when                                            | Default                  |
| ---------------------- | -------------------------------------------- | ----------------------------------------------------- | ------------------------ |
| `renderItem`           | `{ item, index }`                            | for each item (required)                              | none                     |
| `renderEmpty`          | nothing                                      | no items and no next page                             | a plain "empty" state    |
| `renderFooter`         | nothing                                      | the end of the list, all items loaded                 | a plain footer           |
| `renderNextPageLoader` | nothing                                      | at the end, while a next page is available            | a spinner                |
| `renderNextPageError`  | `{ retry }`                                  | the next page failed; `retry` calls `onScrollNearEnd` | a plain error with retry |
| `renderInitialLoader`  | nothing (simple), `{ headerSize }` (virtual) | while the first page loads                            | a spinner                |

## SimpleInfiniteList

Renders every item, with no container. The page scrolls.

```tsx
<SimpleInfiniteList
  data={items}
  isLoadingInitialData={isLoading}
  isFetchingNextPage={isFetchingNextPage}
  isNextPageAvailable={hasNextPage}
  isNextPageError={isNextPageError}
  onScrollNearEnd={() => fetchNextPage()}
  getItemKey={(item) => item.id}
  renderItem={({ item }) => <PostCard post={item} />}
/>;
```

Props of the list, beyond the data and the slots:

| Prop          | Type                                               | Default      | Meaning                                                                                        |
| ------------- | -------------------------------------------------- | ------------ | ---------------------------------------------------------------------------------------------- |
| `listVariant` | `"vertical" \| "horizontal" \| "grid" \| "custom"` | `"vertical"` | The layout. `grid` uses `auto-fill` columns of 300 to 350 px. `custom` adds no layout classes. |
| `className`   | `string`                                           | none         | Classes of the list element. With `custom`, they define the whole layout.                      |
| `marginTop`   | `number` (px)                                      | none         | Space above the list, for a header that floats over it.                                        |

## VirtualInfiniteList

Renders only the rows in view. It must be inside an `InfiniteListScroll`.

```tsx
<InfiniteListScroll scrollRestorationId="posts">
  <InfiniteListScroll.header>
    <h1>Posts</h1>
  </InfiniteListScroll.header>
  <VirtualInfiniteList
    data={items}
    isLoadingInitialData={isLoading}
    isFetchingNextPage={isFetchingNextPage}
    isNextPageAvailable={hasNextPage}
    onScrollNearEnd={() => fetchNextPage()}
    estimatedItemHeight={() => 120}
    initialScrollOffset={savedOffset}
    renderItem={({ item }) => <PostRow post={item} />}
  />
  <InfiniteListScroll.scrollToTop />
</InfiniteListScroll>;
```

Props beyond the data and the slots:

| Prop                       | Type                            | Default                        | Meaning                                                                                           |
| -------------------------- | ------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------- |
| `estimatedItemHeight`      | `(index) => number` (px)        | required                       | The height of the row at `index`. Used before measuring, and as the height when measuring is off. |
| `overscan`                 | `number`                        | `4`                            | Rows rendered beyond the visible area.                                                            |
| `gap`                      | `number` (px)                   | `0`                            | Space between rows.                                                                               |
| `paddingTop`               | `number` (px)                   | `0`                            | Space before the first row.                                                                       |
| `enableElementMeasurement` | `boolean`                       | `false`                        | Measures each row's real height with a `ResizeObserver`, for rows of variable height.             |
| `enableKeyboardNavigation` | `boolean`                       | `false`                        | Scrolls row by row with the keyboard.                                                             |
| `keyboardNavigationKeys`   | `{ previous, next }` (hotkeys)  | `{ previous: "W", next: "S" }` | The keys of the keyboard navigation.                                                              |
| `initialScrollOffset`      | `number` (px)                   | `0`                            | Where the list starts. Restored from the router.                                                  |
| `renderInitialLoader`      | `({ headerSize }) => ReactNode` | a spinner                      | Shown instead of the rows while the first page loads. `headerSize` is the header height.          |

The end row (the loader, the error, the footer or the empty state) is always
measured, whatever `enableElementMeasurement` is.

## InfiniteListScroll

The scrolling container. It owns the scroll element, the header height and the
restoration id.

| Part / prop                      | Meaning                                                                                                                                                               |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `scrollRestorationId`            | Identifies the container for scroll restoration. It is written as `data-scroll-restoration-id`, which the router reads.                                               |
| `additionalHeaderHeight`         | Extra space (px) the list leaves at the top, besides the header's height.                                                                                             |
| `InfiniteListScroll.header`      | The header. `variant`: `absolute` (default) floats over the list; `relative` takes its own space. Its height is measured.                                             |
| `InfiniteListScroll.scrollToTop` | A button that appears after scrolling past `threshold` (default `300`). Its `children` render function can replace the default button and receives `{ scrollToTop }`. |

`useInfiniteListScrollContext()` reads the container from a component inside
it. It returns `scrollContainerRef`, `scrollElement`, `scrollContainerHeaderRef`,
`scrollRestorationId` and `headerHeight`.

## Scroll restoration

The lib takes the offset as a number. The app reads the saved offset of its
router for the container with the restoration id, then passes it to the list.
The app's hook `useScrollRestorationOffset` does this (it must be used inside an
`InfiniteListScroll` that has a `scrollRestorationId`):

```tsx
const savedOffset = useScrollRestorationOffset();

<VirtualInfiniteList initialScrollOffset={savedOffset} ... />;
```

Only lists that should resume need it. A list in a quick picker does not.

## Keyboard navigation

Off by default. When on, `W` and `S` (or the keys you give) move row by row. Only
the most recently mounted list with the option on reacts, and typing in an input
is ignored. The keys are `Hotkey` values of `@tanstack/react-hotkeys`, so a key
is written the way that library names it:

```tsx
<VirtualInfiniteList enableKeyboardNavigation keyboardNavigationKeys={{ previous: previousKey, next: nextKey }} ... />;
```

## Types

| Type                                                        | What it describes                              |
| ----------------------------------------------------------- | ---------------------------------------------- |
| `InfiniteListData<T>`                                       | The data and state props of both lists.        |
| `InfiniteListSlots<T>`                                      | The slots of both lists.                       |
| `RenderItemProps<T>`                                        | `{ item, index }`, what `renderItem` receives. |
| `KeyboardNavigationKeys`                                    | `{ previous, next }`, both hotkeys.            |
| `InfiniteListScrollContextProps`                            | What `useInfiniteListScrollContext` returns.   |
| `SimpleInfiniteListProps<T>`, `VirtualInfiniteListProps<T>` | The props of each list.                        |
