# @web/toast overview

`@web/toast` is the toast system of the web apps: a `toast` API that works from
anywhere, including outside React, a provider that draws the toasts, and a basic
toast layout that can be replaced.

## The problem it solves

A toast is the short message an app shows after something happens: "Saved",
"Something went wrong", "Copied". Every app needs the same stacking, timeouts,
swipe-to-dismiss and placement on mobile. Building that on each screen, or
passing a setter through the tree, is more code than the message. `@web/toast`
keeps one API and one provider.

## What it does

- Shows success, error, warning and info toasts, and custom toasts with your
  own component inside the same card.
- Stacks, animates and dismisses them (timeout, close button, swipe) with
  [Base UI Toast](https://base-ui.com/react/components/toast).
- Places them in one of six screen positions. On a small screen every toast
  goes to the top.
- Works from plain code: a `toast.error(...)` in an API error handler does not
  need React in scope.

## What it does not do

- It does not decide when to toast. An app decides whether a failed request
  shows a toast; this lib never fires one by itself.
- It does not fetch data, log or track.
- It does not hold app state. The toasts live in Base UI's managers, one per
  position.

## Where it sits

| Aspect      | Value                                                                                                   |
| ----------- | ------------------------------------------------------------------------------------------------------- |
| Scope       | `packages/web/*`: a frontend-only lib, with the entry `@web/toast` and the style `@web/toast/toast.css` |
| Who imports | `apps/web`: the root route mounts the provider, and the query error handler and forms call the API      |
| Depends on  | `@web/ui` (the close and action buttons), `@base-ui/react`, Lucide, Tailwind Variants                   |

## Vocabulary

- **`toast` API**: the object with `success`, `error`, `warning`, `info`,
  `custom` and `dismiss`. Each call returns the id of the toast.
- **`ToastProvider`**: the component placed once, high in the tree. It renders
  the toasts and sets the default position.
- **Basic toast**: one of the four variants (success, error, warning, info),
  with an icon and colors. The layout is `BaseToast`.
- **Custom toast**: a toast whose content is a component you pass to
  `toast.custom`.
- **Position**: one of six screen areas. Each has its own stack.
- **Variant config**: the icon and the classes of one basic variant
  (`ToastVariantConfig`). The provider merges your overrides into the defaults.
