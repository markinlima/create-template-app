# @web/ui best practices

## Recipes from the apps

### Buttons in the app

The app uses `Button` for its actions: the sign-out, the landing header, the
error feedback and the maintenance and not-found pages. The usual pattern is a
plain button with a variant and a size, and a `render` prop when the button is a
link:

```tsx
import { Button } from "@web/ui/button";

<Button variant="outline" size="sm">Voltar</Button>;
```

### The reduced-motion switch

The settings page uses `Switch` with a label next to it, linked by `id`:

```tsx
import { Switch } from "@web/ui/switch";

<label htmlFor={id}>Movimento reduzido</label>
<Switch id={id} checked={value} onCheckedChange={setValue} />;
```

Give the switch a visible label with `htmlFor` (a switch with no name is not
accessible, see the accessibility rule in the repo).

### Tooltip provider at the root

The app mounts `Tooltip.provider` once in the root route, above everything that
uses a tooltip. Every `Tooltip` below it shares the provider's delay. A tooltip
outside the provider does not work as the rest of the app does.

### Confirm before a destructive action

Use the confirmation preset for a plain "confirm or cancel". It already has the
footer and the raised buttons the app's dialog rules ask for:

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

For a dialog with a form or other content, build it with the parts and follow
the dialog rules in [dialogs](../../../../.agents/rules/web/design/dialogs.md):
the title has a `RoundedIcon`, the buttons are `raised` and sit in
`Dialog.footer`.

## Recommended configuration

- Point the app's Tailwind at the lib's `src` (see [usage](./usage.md#setup-in-the-app)).
- Keep the theme tokens complete: a missing token makes a class generate no
  color, and the component looks empty. Check every theme.
- Use `variant` and `size` for the look. Add `className` only for layout
  (width, margin), not to recreate a variant.

## Common mistakes

| Mistake                                          | What happens                                                         | Fix                                                                |
| ------------------------------------------------ | -------------------------------------------------------------------- | ------------------------------------------------------------------ |
| A form submit button without `type="submit"`     | `Button` defaults to `type="button"`, so the form does not submit    | Pass `type="submit"`                                               |
| A link styled as a button with a plain `Button`  | a `button` inside an `a`, or a `button` that navigates nothing       | Pass `render={<a href=... />}` or the router link                  |
| Importing from `constants/`                      | the subpath is not exported; only components map to entry points     | The motion constants are used through the components, not imported |
| A controlled dialog without `onOpenChange`       | the dialog cannot close on the close button                          | Pass `open` and `onOpenChange`, the app closes it                  |
| A `Tooltip` outside `Tooltip.provider`           | it works without the shared delay and the app's behavior differs     | Mount the provider once in the root                                |
| Missing `@source` in the app's CSS               | the lib's classes are not generated and the components look unstyled | Add the `@source` line                                             |
| A color class such as `bg-red-500` in a consumer | the app turned off the default palette, so no color is generated     | Use a theme token (`bg-destructive`)                               |

### Images

- An absolute URL (`https://...`) is used as it is.
- A path that starts with `/` is resolved under `/images`. So `/logo.png`
  loads `/images/logo.png`. Put the file in the app's `public/images` folder.
- Any other value shows a card with an "invalid image link" message.
- To get autocomplete on `src`, augment `ImageRegistry` in the app, as the
  comment in the image entry shows.

## Edge cases

- An image that fails to load shows an error card with a retry button.
- `Button` with `render` takes the element's own behavior; the lib sets
  `nativeButton` to `false`, so pass a real `button` element only without `render`.
- A popup with `POPUP_MOTION` (tooltip, popover, dropdown) uses the same motion
  everywhere. The app's "less motion" switch turns it off globally, through the
  app's stylesheet.

## Testing tips

- The lib has no unit tests yet. Its checks are `lint` (type-check and Biome)
  and `ts:check`.
- Test the components through the app: run `ts:check` in `apps/web`, which
  consumes every component.
- Components render DOM (portals and focus), so a unit test needs a DOM
  library. That library is not in the repo; adding it is a decision to ask
  about first.
- Check keyboard behavior by hand: `Tab`, `Enter`, `Space`, arrow keys and
  `Escape` on each control.
