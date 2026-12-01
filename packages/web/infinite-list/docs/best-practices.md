# @web/infinite-list best practices

## Recipes

The app uses the lib in one place today: `useScrollRestorationOffset` reads the
container's context to restore the scroll position. No screen of the app renders
a list yet, so the recipes below are EXAMPLE code built from the lib's props. They
are not used by the apps.

### EXAMPLE: a feed with a virtual list and a page error

```tsx
// EXAMPLE: not used by the apps yet
const query = useInfiniteFeedQuery();
const items = query.data?.pages.flatMap((page) => page.items);

<InfiniteListScroll scrollRestorationId="feed">
  <VirtualInfiniteList
    data={items}
    isLoadingInitialData={query.isPending}
    isFetchingNextPage={query.isFetchingNextPage}
    isNextPageAvailable={query.hasNextPage}
    isNextPageError={query.isFetchNextPageError}
    onScrollNearEnd={() => query.fetchNextPage()}
    estimatedItemHeight={() => 96}
    getItemKey={(item) => item.id}
    renderItem={({ item }) => <FeedRow item={item} />}
    renderNextPageError={({ retry }) => (
      <button type="button" onClick={retry}>Tentar de novo</button>
    )}
  />
  <InfiniteListScroll.scrollToTop />
</InfiniteListScroll>;
```

The `retry` of the error slot calls `onScrollNearEnd`, so the same function that
loads the next page also retries it.

### EXAMPLE: a grid with its own skeleton

A grid feed shows skeleton cards while it loads. The initial loader and the next
page loader both need the grid classes, because the loader sits in the grid:

```tsx
// EXAMPLE: not used by the apps yet
<SimpleInfiniteList
  listVariant="grid"
  data={items}
  isLoadingInitialData={isPending}
  isFetchingNextPage={isFetchingNextPage}
  isNextPageAvailable={hasNextPage}
  onScrollNearEnd={() => fetchNextPage()}
  renderInitialLoader={() => <CardsSkeleton />}
  renderNextPageLoader={() => <CardsSkeleton />}
  renderItem={({ item }) => <Card item={item} />}
/>;
```

The loader of a grid spans every column. A skeleton of several cards is drawn
with the same grid classes, so it fills the row the way the items do. Use
`listVariant="custom"` with a `className` that defines the whole layout when the
default grid is not the one you need.

## Recommended configuration

- Feed `isFetchingNextPage` from the query's `isFetchingNextPage` (not `isFetching`).
- Use a stable `getItemKey` for items that can move or be removed. Without it the
  index is the key, and a removal in the middle reuses the rows of the next item.
- Give the virtual list an `estimatedItemHeight` close to the real height. Turn on
  `enableElementMeasurement` only for rows of variable height: it costs a
  resize observer per row.
- Keep `overscan` at its default unless the rows are heavy to render. A larger
  value renders more rows off screen.
- Give each scroll container a `scrollRestorationId` when the screen should come
  back where the user left it.

## Common mistakes

| Mistake                                                           | What happens                                                                                  | Fix                                                                |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `isFetching` passed as `isFetchingNextPage`                       | the trigger pauses on any refetch, and a page error is hidden while a background refetch runs | Pass the query's `isFetchingNextPage`                              |
| `VirtualInfiniteList` outside `InfiniteListScroll`                | it has no scroll element and does not scroll                                                  | Wrap it in an `InfiniteListScroll`                                 |
| `estimatedItemHeight` far from the real height, without measuring | rows jump, and the scroll bar moves as the list loads                                         | Measure the height, or enable `enableElementMeasurement`           |
| A `renderNextPageError` that does not call `retry`                | the error stays, and nothing loads again                                                      | Call the `retry` the slot receives                                 |
| `listVariant` `grid` with a `className` that sets its own columns | both sets of classes apply and the cascade decides                                            | Use `listVariant="custom"` and put the whole layout in `className` |
| A skeleton loader with no grid classes in a grid list             | the skeletons stack in one column                                                             | Give the loader the same grid classes as the list                  |
| Restoring the scroll offset in a list that should not resume      | the picker opens at the old position                                                          | Pass `initialScrollOffset` only where the screen should resume     |

## Edge cases

- A failed page does not retry on its own. The error slot appears, and the user
  or the app calls `retry`. This avoids a loop against a failing API.
- The pagination trigger fires when the end comes into view, and again when more
  items arrive while it is still in view. A short page therefore keeps loading
  until the screen is full, or the data ends.
- A list with no `onScrollNearEnd` does not load more by itself. In the simple
  list it still shows the loader while a page is being fetched.
- Empty data with no next page shows the empty slot; with items it shows the
  footer.
- `data` can be `undefined` while the first page loads. The list then shows the
  initial loader, not an empty state.
- The lists set `aria-busy` while a page is being fetched. The rows are list
  items; the lib does not use `role="feed"`.
- Keyboard navigation affects only the most recently mounted list with the option
  on. Two lists on one screen with the option on are not a supported case.

## Testing tips

- The simple list is tested with static markup (`react-dom/server`): the
  initial loader, the empty state, the footer, the grid classes and the error
  slot. The render slot is tested the same way. The virtual list has no test yet.
- The pagination trigger, the scroll position and the measuring are not covered,
  because they need a DOM. A DOM library is not in the repo; ask before adding one.
- The keyboard stack is tested as a pure module.
- Run `bun run test` and `bun run ts:check` in this package after a change, and
  `ts:check` in `apps/web`.
