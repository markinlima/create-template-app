# @web/ui usage

## Install

Declare the lib in the app's `package.json` as a workspace dependency, then
run `bun install` at the root:

```json
"@web/ui": "workspace:*"
```

## Import

Each component has its own entry point. Import the compound, never its parts
as loose functions:

```tsx
import { Button } from "@web/ui/button";
import { Dialog } from "@web/ui/dialog";
```

The entry point of a component is the folder `src/components/<name>/` of the
lib, so `@web/ui/<name>` maps to it. Look at that folder for the parts and the
types of each component.

## Setup in the app

Two things are required in the app, otherwise the components render unstyled
or missing classes:

1. Point Tailwind at the lib's source, so its classes are generated:

   ```css
   @source "../../../../packages/web/ui/src";
   ```

2. Define the theme tokens the components read (`background`, `foreground`,
   `primary`, `primary-foreground`, `destructive`, `input`, `ring`, ...). The
   app's `@theme` block maps them to Tailwind colors. See [styling](#styling).

Put the tooltip provider once, high in the tree, when the app uses tooltips:

```tsx
import { Tooltip } from "@web/ui/tooltip";

<Tooltip.provider>{children}</Tooltip.provider>;
```

## Components

Every component is a compound component. Its parts are listed here.

| Import                        | Component            | Parts                                                                                                                                                                             |
| ----------------------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@web/ui/accordion`           | `Accordion`          | `item`, `trigger`, `content`                                                                                                                                                      |
| `@web/ui/avatar`              | `Avatar`             | `image`, `fallback`, `badge`, `group`, `groupCount`                                                                                                                               |
| `@web/ui/badge`               | `Badge`              | none                                                                                                                                                                              |
| `@web/ui/button`              | `Button`             | none                                                                                                                                                                              |
| `@web/ui/callout`             | `Callout`            | none                                                                                                                                                                              |
| `@web/ui/card`                | `Card`               | `header`, `title`, `description`, `action`, `content`, `footer`                                                                                                                   |
| `@web/ui/calendar`            | `Calendar`           | none (props of `react-day-picker`)                                                                                                                                                |
| `@web/ui/carousel`            | `Carousel`           | `content`, `item`, `previous`, `next` (the root is the provider)                                                                                                                  |
| `@web/ui/checkbox`            | `Checkbox`           | none                                                                                                                                                                              |
| `@web/ui/compact-container`   | `CompactContainer`   | `header`, `item`                                                                                                                                                                  |
| `@web/ui/date-picker`         | `DatePicker`         | none (see `DatePickerProps`)                                                                                                                                                      |
| `@web/ui/dialog`              | `Dialog`             | `trigger`, `portal`, `overlay`, `content`, `header`, `footer`, `scrollArea`, `title`, `description`, `close`, `presets`                                                           |
| `@web/ui/drag-and-drop`       | `DragAndDropFile`    | none                                                                                                                                                                              |
| `@web/ui/drawer`              | `Drawer`             | `trigger`, `close`, `portal`, `overlay`, `content`, `header`, `footer`, `title`, `description`                                                                                    |
| `@web/ui/dropdown-menu`       | `DropdownMenu`       | `portal`, `trigger`, `content`, `group`, `groupLabel`, `item`, `checkboxItem`, `radioGroup`, `radioItem`, `separator`, `shortcut`, `submenu`, `submenuTrigger`, `submenuContent`  |
| `@web/ui/fullscreen`          | `Fullscreen`         | `portal`, `overlay`, `content`, `simple`, `closeButton` (the root is the provider)                                                                                                |
| `@web/ui/gradient-background` | `GradientBackground` | none                                                                                                                                                                              |
| `@web/ui/gradient-corners`    | `GradientCorners`    | none                                                                                                                                                                              |
| `@web/ui/hover-card`          | `HoverCard`          | `trigger`, `content`                                                                                                                                                              |
| `@web/ui/image`               | `Image`              | none (see [best practices](./best-practices.md#images))                                                                                                                           |
| `@web/ui/input`               | `Input`              | none                                                                                                                                                                              |
| `@web/ui/landing`             | `Landing`            | `section`, `container`, `title`                                                                                                                                                   |
| `@web/ui/popover`             | `Popover`            | `trigger`, `content`, `header`, `title`, `description`                                                                                                                            |
| `@web/ui/progress`            | `Progress`           | none                                                                                                                                                                              |
| `@web/ui/radio-group`         | `RadioGroup`         | `item`                                                                                                                                                                            |
| `@web/ui/rounded-icon`        | `RoundedIcon`        | none                                                                                                                                                                              |
| `@web/ui/select`              | `Select`             | `group`, `value`, `trigger`, `content`, `label`, `item`, `separator`, `scrollUpButton`, `scrollDownButton`                                                                        |
| `@web/ui/separator`           | `Separator`          | none                                                                                                                                                                              |
| `@web/ui/shadow-blur`         | `ShadowBlur`         | none                                                                                                                                                                              |
| `@web/ui/shortcut-card`       | `ShortcutCard`       | none                                                                                                                                                                              |
| `@web/ui/sidebar`             | `Sidebar`            | `panel`, `content`, `header`, `footer`, `separator`, `trigger`, `rail`, `inset`, `input`, `group`, `groupLabel`, `groupContent`, `groupAction`, `menu` (the root is the provider) |
| `@web/ui/simple-loader`       | `SimpleLoaderIcon`   | none                                                                                                                                                                              |
| `@web/ui/skeleton`            | `Skeleton`           | none                                                                                                                                                                              |
| `@web/ui/slider`              | `Slider`             | none                                                                                                                                                                              |
| `@web/ui/switch`              | `Switch`             | none                                                                                                                                                                              |
| `@web/ui/textarea`            | `Textarea`           | none                                                                                                                                                                              |
| `@web/ui/tooltip`             | `Tooltip`            | `trigger`, `content`, `provider`                                                                                                                                                  |

Some components export their types from the same entry, for example
`ButtonProps`, `ButtonVariants` (`@web/ui/button`) and `ImageRegistry`
(`@web/ui/image`). Read the `index.tsx` of the component for the full list.

### Extra entry points

The package exports three subpaths on top of the components:

| Import                                      | What it is                               |
| ------------------------------------------- | ---------------------------------------- |
| `@web/ui/dialog/presets/confirm-dialog`     | `ConfirmationDialog`, the confirm preset |
| `@web/ui/carousel/components/provider`      | the carousel provider, on its own        |
| `@web/ui/carousel/context/carousel-context` | the carousel context, for custom parts   |
| `@web/ui/sidebar/context/sidebar-context`   | the sidebar context, for custom parts    |

## Examples

Each example uses only the parts listed above.

### Button

```tsx
import { Button } from "@web/ui/button";

<Button variant="outline" size="sm">
  Cancelar
</Button>;
```

- `variant`: `primary` (default), `outline`, `secondary`, `ghost`,
  `destructive`, `link`.
- `size`: `default`, `sm`, `lg`, `icon`.
- `raised`: adds the 3D shadow of the lib.
- `type` defaults to `"button"`. Pass `type="submit"` inside a form.
- `render`: renders another element (a link, for instance) with the styles of
  the button. The lib sets `nativeButton` to `false` when `render` is given.

### Dialog

```tsx
import { Button } from "@web/ui/button";
import { Dialog } from "@web/ui/dialog";

<Dialog>
  <Dialog.trigger render={<Button variant="outline">Abrir</Button>} />
  <Dialog.content>
    <Dialog.header>
      <Dialog.title>Título</Dialog.title>
      <Dialog.description>Descrição do que acontece.</Dialog.description>
    </Dialog.header>
    <Dialog.footer>
      <Dialog.close render={<Button raised>Fechar</Button>} />
    </Dialog.footer>
  </Dialog.content>
</Dialog>;
```

A controlled dialog takes `open` and `onOpenChange` on the root: the app closes
it, the dialog does not close on navigation.

### Confirmation dialog

```tsx
import { Dialog } from "@web/ui/dialog";

<Dialog.presets.confirmation
  dialogTrigger={() => <Button variant="destructive">Excluir</Button>}
  confirmButtonVariant="destructive"
  confirmButtonLabel="Excluir"
  onClickConfirm={handleDelete}
>
  Esta ação não pode ser desfeita.
</Dialog.presets.confirmation>;
```

The same component is exported as `ConfirmationDialog` from
`@web/ui/dialog/presets/confirm-dialog`. Its props are `children`,
`open`, `onOpenChange`, `dialogTrigger`, `onClickConfirm`, `onClickCancel`,
`confirmButtonVariant`, `confirmButtonLabel`, `confirmButtonIcon`,
`portalContainer` and `className`.

### Select

```tsx
import { Select } from "@web/ui/select";

<Select items={options} value={value} onValueChange={setValue}>
  <Select.trigger>
    <Select.value placeholder="Escolha" />
  </Select.trigger>
  <Select.content>
    {options.map((option) => (
      <Select.item key={option.value} value={option.value}>
        {option.label}
      </Select.item>
    ))}
  </Select.content>
</Select>;
```

`items` takes `{ value, label }` objects. The controlled form is `value` with
`onValueChange`. `defaultValue` works for the uncontrolled form.

### Tooltip

```tsx
import { Tooltip } from "@web/ui/tooltip";

<Tooltip>
  <Tooltip.trigger>?</Tooltip.trigger>
  <Tooltip.content>Explica o campo.</Tooltip.content>
</Tooltip>;
```

The root is `Tooltip`; `Tooltip.provider` must be above it in the tree.

### Input

```tsx
import { Input } from "@web/ui/input";

<Input type="email" autoComplete="email" aria-invalid={hasError} />;
```

`Input` takes the props of a native `input`. Its `raised` prop matches the
shadow of a raised button.

### Card

```tsx
import { Card } from "@web/ui/card";

<Card>
  <Card.header>
    <Card.title>Título</Card.title>
    <Card.description>Descrição.</Card.description>
  </Card.header>
  <Card.content>Conteúdo.</Card.content>
  <Card.footer>Rodapé.</Card.footer>
</Card>;
```

### Image

```tsx
import { Image } from "@web/ui/image";

<Image src="https://example.com/photo.jpg" alt="Foto do produto" width={320} height={240} />;
```

`src` is either an absolute URL or a path that starts with `/`. A local path is
resolved under `/images` (`/logo.png` becomes `/images/logo.png`). See
[best practices](./best-practices.md#images).

### Sidebar

```tsx
import { Sidebar } from "@web/ui/sidebar";

<Sidebar>
  <Sidebar.panel>
    <Sidebar.header>Cabeçalho</Sidebar.header>
    <Sidebar.content>
      <Sidebar.group>
        <Sidebar.groupLabel>Menu</Sidebar.groupLabel>
        <Sidebar.groupContent>
          <Sidebar.menu>{/* items */}</Sidebar.menu>
        </Sidebar.groupContent>
      </Sidebar.group>
    </Sidebar.content>
    <Sidebar.footer>Rodapé</Sidebar.footer>
  </Sidebar.panel>
  <Sidebar.trigger />
</Sidebar>;
```

The `Sidebar` root is the provider. The `Sidebar.trigger` and the panel share its
state through the sidebar context. The hook that reads it is not exported from
the entry point; use the `Sidebar.trigger` part or the context subpath above.

## Styling

The components take their colors from the theme tokens of the app, through
Tailwind classes such as `bg-background`, `text-foreground`, `bg-primary`,
`text-muted-foreground`, `border-input`, `bg-destructive` and `ring-ring`. The
app defines them as CSS variables and maps them in its `@theme` block.

- A component's `className` is merged with its own classes by Tailwind Variants.
  Put the change in `className`, not in a wrapper, so the variants still apply.
- Do not hardcode colors in consumers. Use a token.
- The popup motion is built in. A consumer does not add its own enter or leave
  animation to the components.
