# @web/toast usage

## Install

Declare the lib in the app's `package.json` as a workspace dependency, then run
`bun install` at the root:

```json
"@web/toast": "workspace:*"
```

## Setup in the app

1. Import the stylesheet once, in the app's global CSS. It holds the stacking
   animation, which needs the CSS variables Base UI sets:

   ```css
   @import "@web/toast/toast.css";
   ```

2. Point Tailwind at the lib's source, so its classes are generated:

   ```css
   @source "../../../../packages/web/toast/src";
   ```

3. Mount `ToastProvider` once, high in the tree (the app's root route):

   ```tsx
   import { ToastProvider } from "@web/toast";

   <ToastProvider position="bottom-right">{children}</ToastProvider>;
   ```

The provider must be mounted before the first toast is shown. A toast fired
before it mounts still gets the default position, `bottom-right`, from the lib.

## Show a toast

The `toast` API works from components and from plain code:

```tsx
import { toast } from "@web/toast";

toast.success({ title: "Salvo", description: "Suas alterações foram salvas." });
toast.error({ title: "Erro 500", description: "Tente novamente." });
toast.warning({ title: "Atenção", description: "Sua sessão vai expirar." });
toast.info({ title: "Novidade", description: "Há uma nova versão." });
```

Every method returns the toast's id. Pass it to `toast.dismiss(id)` to close
that toast. `toast.dismiss()` with no id closes every toast.

The app's query error handler uses the same API:

```ts
toast.error({ title: `Erro ${status}`, description: errorMessage });
```

### ToastOptions

| Option        | Type                 | Default        | Meaning                                                               |
| ------------- | -------------------- | -------------- | --------------------------------------------------------------------- |
| `title`       | `ReactNode`          | none           | The heading of the toast.                                             |
| `description` | `ReactNode`          | none           | The text under the heading.                                           |
| `timeout`     | `number` (ms)        | `5000`         | Time before the toast closes itself. `0` keeps it until it is closed. |
| `priority`    | `"low" \| "high"`    | none set       | `high` makes screen readers announce the toast at once.               |
| `position`    | `ToastPosition`      | the provider's | Where the toast shows up. On mobile it always goes to the top.        |
| `action`      | `{ label, onClick }` | none           | A button inside the toast, such as "Tentar de novo".                  |
| `onClose`     | `() => void`         | none           | Runs when the toast closes.                                           |
| `onRemove`    | `() => void`         | none           | Runs when the toast is removed from the stack.                        |

```tsx
toast.error({
  title: "Não foi possível enviar",
  position: "top-center",
  action: { label: "Tentar de novo", onClick: retry },
});
```

## Custom toasts

`toast.custom` renders your own component inside the same card. The card keeps
the stacking, the swipe, the timeout and the position.

```tsx
toast.custom(({ close }) => <NewMessage onOpen={close} />, { position: "top-right" });
```

The render function receives `{ toast, close }`. `close()` closes this toast.
`CustomToastOptions` adds `className`, which replaces or adds classes to the card
(for example to drop its padding).

## Positions

| Position        | Where               |
| --------------- | ------------------- |
| `top-left`      | top left corner     |
| `top-center`    | top, centered       |
| `top-right`     | top right corner    |
| `bottom-left`   | bottom left corner  |
| `bottom-center` | bottom, centered    |
| `bottom-right`  | bottom right corner |

Below Tailwind's `sm` breakpoint (`max-width: 639.98px`) every toast goes to
`top-center`, full width.

## ToastProvider props

| Prop        | Type                                                         | Default          | Meaning                                                                       |
| ----------- | ------------------------------------------------------------ | ---------------- | ----------------------------------------------------------------------------- |
| `position`  | `ToastPosition`                                              | `"bottom-right"` | Where toasts show up when they do not set a `position`.                       |
| `timeout`   | `number` (ms)                                                | `5000`           | Time before a toast closes itself.                                            |
| `limit`     | `number`                                                     | `5`              | How many toasts of the same position are visible at once.                     |
| `baseToast` | `ComponentType<BaseToastProps>`                              | `BaseToast`      | Replaces the layout of the basic toasts.                                      |
| `variants`  | `Partial<Record<ToastVariant, Partial<ToastVariantConfig>>>` | the defaults     | Overrides the icon and classes of the basic toasts. Only given fields change. |

`ToastVariantConfig` has `icon` (a Lucide icon), `className` (the tinted
gradient behind the toast, such as `from-success/10`) and `iconClassName` (the
icon's classes, such as `fill-success`).

```tsx
<ToastProvider
  variants={{
    success: { icon: CheckIcon, iconClassName: "fill-primary" },
  }}
>
  {children}
</ToastProvider>
```

## Replacing the basic toast

`BaseToast` is the default layout of the four basic variants. A replacement
receives the same props and renders the same kind of content:

```tsx
import type { BaseToastProps } from "@web/toast";

function MyBaseToast({ toast, variant }: BaseToastProps) {
  // renders Toast.Content with toast.title, toast.description and the close button
}

<ToastProvider baseToast={MyBaseToast}>{children}</ToastProvider>;
```

`BaseToastProps` is `{ toast, variant }`. `toast` is the Base UI toast object, and
`variant` is the `ToastVariantConfig` of its variant. The default layout is
the reference for the parts it uses (`Toast.Content`, `Toast.Title`,
`Toast.Description`, `Toast.Action` and `Toast.Close`).

## Exports

| Export                                    | What it is                                      |
| ----------------------------------------- | ----------------------------------------------- |
| `toast`                                   | The programmatic API.                           |
| `ToastProvider`                           | The provider.                                   |
| `BaseToast`, `BaseToastProps`             | The default basic layout and its props.         |
| `defaultToastVariants`                    | The default icon and classes of each variant.   |
| `ToastOptions`, `CustomToastOptions`      | The options types.                              |
| `ToastAction`                             | The type of the `action` option.                |
| `ToastCustomRender`, `ToastCustomContext` | The type of the `toast.custom` render function. |
| `ToastPosition`, `toastPositions`         | The positions and their list.                   |
| `ToastVariant`, `ToastVariantConfig`      | The basic variants and their config.            |
| `@web/toast/toast.css`                    | The stacking stylesheet (a separate entry).     |
