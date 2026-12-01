# @web/infinite-list overview

`@web/infinite-list` is the infinite list of the web apps: a virtualized list for
long data, a simple list for short data, and the scroll container they live in.
It knows nothing about where the data comes from or how the app routes.

## The problem it solves

A feed loads one page at a time. The list must start loading the next page
when the user nears the end, show a loader while it does, a retry when a page
fails, an empty state, a footer at the end, and keep the scroll position across
navigation. For long lists it also has to render only the rows in view. Writing
that per screen is repetitive and easy to get wrong (a page that fires twice, a
retry that loops). `@web/infinite-list` does it once.

## What it does

- Renders a list from the data and the states of a paged query: the first page,
  the next page, a failed page and the end of the list.
- Fires the pagination trigger when the end of the list comes into view, and
  again when more items arrive while the end is still visible.
- Virtualizes the rows (`VirtualInfiniteList`), or renders all of them
  (`SimpleInfiniteList`) with a layout (`vertical`, `horizontal`, `grid`).
- Gives the scroll container a header, a scroll-to-top control and a restoration
  id the router can use.
- Lets the app replace each visual part (item, empty state, loader, error,
  footer) with its own render function.

## What it does not do

- It does not fetch. The app's query gives it the data and the state flags.
- It does not know the router. The scroll offset to restore is passed in
  (`initialScrollOffset`), and the app reads it from its router.
- It does not provide the visual design of the app. Its default parts are plain
  text and a spinner; the app passes its own slots where they do not fit.

## Where it sits

| Aspect      | Value                                                                                                                                       |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Scope       | `packages/web/*`: a frontend-only lib, single entry (`@web/infinite-list`)                                                                  |
| Who imports | `apps/web`, in its scroll-restoration hook (`useScrollRestorationOffset`)                                                                   |
| Depends on  | `@tanstack/react-virtual`, `react-intersection-observer`, `@tanstack/react-hotkeys`, `@web/shared` (scroll element size), Tailwind Variants |

## Vocabulary

- **`InfiniteListScroll`**: the scrolling container. The virtual list must be
  inside it, because it owns the scroll element and the header height.
- **Header**: the `InfiniteListScroll.header` part. Its height is measured so
  the list starts below it.
- **Virtual list** (`VirtualInfiniteList`): renders only the rows in view. Its
  rows need an estimated height.
- **Simple list** (`SimpleInfiniteList`): renders every row. It needs no
  container; the page scrolls.
- **Slot**: a render function for one visual part (`renderItem`, `renderEmpty`,
  `renderFooter`, `renderNextPageLoader`, `renderNextPageError`,
  `renderInitialLoader`).
- **Pagination trigger**: the loader at the end. When it comes into view it
  calls `onScrollNearEnd`.
- **End row**: the row after the last item. It holds the loader, the error, the
  footer or the empty state.
