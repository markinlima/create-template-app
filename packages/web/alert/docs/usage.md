# @web/alert usage

## Install

Declare the lib in the app's `package.json` as a workspace dependency, then run
`bun install` at the root:

```json
"@web/alert": "workspace:*"
```

## Import

```tsx
import { AlertCenter, useAlertQueue } from "@web/alert";
import type { AlertItem, AlertContentBase, MarkdownAlertContent } from "@web/alert";
```

## Show the alerts

Mount `AlertCenter` once, in a layout the signed-in user always reaches, and pass
the list:

```tsx
import { AlertCenter } from "@web/alert";

<AlertCenter alerts={alerts} seenStorageKey={`alerts-seen:${user.id}`} />;
```

The app's list is an array of `AlertItem`s:

```ts
import type { AlertItem } from "@web/alert";

export const alerts: AlertItem[] = [
  {
    id: "update-notes-1",
    content: {
      type: "markdown",
      importance: "low",
      title: "Novidades",
      body: "Texto de **nota de versão**.",
    },
  },
];
```

### AlertCenter props

| Prop                | Type                                            | What it does                                                                                              |
| ------------------- | ----------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `alerts`            | `AlertItem[]`                                   | The alerts that exist. Seen ones are skipped.                                                             |
| `contentComponents` | `{ [type]: ComponentType<{ alert, content }> }` | The component of each custom kind of content, by its `type`. Not needed for `markdown`.                   |
| `seenStorageKey`    | `string`                                        | Where the seen ids are kept in the browser. Use one key per user. Without it, only until the page closes. |
| `onSeen`            | `(alert) => void`                               | Called when an alert is seen, to tell the API.                                                            |

## Content

An alert is `{ id, content, endsAt? }`. With `endsAt` (an ISO date) the alert is left out once that moment passes, even if it is still in the list, so a tab left open for days doesn't show a notice that is over. Without it the alert never expires.

A content has these fields, for every kind:

| Field        | Type                              | Meaning                                                     |
| ------------ | --------------------------------- | ----------------------------------------------------------- |
| `type`       | `string`                          | Picks the component. `markdown` is built in.                |
| `importance` | `"low" \| "medium" \| "high"`     | How the alert can be closed. See [importance](#importance). |
| `title`      | `string`                          | Shown in the heading of the dialog, for every kind.         |
| `variant`    | `"update" \| "info" \| "warning"` | Icon and color of the heading. Default `info`.              |

The built-in `markdown` kind adds:

| Field             | Type     | Meaning                                                                                                    |
| ----------------- | -------- | ---------------------------------------------------------------------------------------------------------- |
| `body`            | `string` | The text, in markdown: paragraphs, lists, links and images. Raw HTML is not rendered.                      |
| `buttonLabel`     | `string` | Text of the button. Default: `Entendi` for a lone alert, `Próximo`, or `Concluir` for the last of several. |
| `cooldownSeconds` | `number` | Seconds the button waits before it works. Default by importance.                                           |

The markdown kind renders links in another tab, and images load when they are
about to be seen. Unsafe URLs (such as `javascript:`) are dropped. Raw HTML is
shown as plain text, never rendered.

An alert whose `type` has no component is skipped. Its id still counts as
current, so its "seen" state is not lost when the list changes.

The dialog has a fixed height when there are several alerts, so the buttons do
not move between them. A lone alert is as tall as its text, up to the height of
the screen.

## Importance

| Importance | The dialog can be closed by                    | The button waits     |
| ---------- | ---------------------------------------------- | -------------------- |
| `low`      | the X, a click outside, `Escape` or the button | nothing              |
| `medium`   | the button only                                | nothing              |
| `high`     | the button only                                | 5 seconds by default |

The most important alerts come first in the queue. A `low` alert is therefore
last, and by then the alerts that had to be read are done.

`cooldownSeconds` overrides the wait of the importance. An alert that was
already read in this dialog has no wait.

## Built-in parts

The parts go inside a content component. They read the queue of the dialog, so
they work only there.

| Part                     | Renders                                                                                                                          |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `AlertCenter.body`       | The scrolling box of the content. The next alert starts from its top.                                                            |
| `AlertCenter.footer`     | The dialog footer: the dots on the left and its `children` (the buttons) on the right.                                           |
| `AlertCenter.nextButton` | The button that goes to the next alert (closes the dialog at the last one). Takes the props of a `Button` and `cooldownSeconds`. |
| `AlertCenter.backButton` | The button that goes back. Nothing is drawn at the first alert.                                                                  |
| `AlertCenter.dots`       | One dot per alert, the current one marked.                                                                                       |

`nextButton` and `backButton` run their `onClick` first. Call
`event.preventDefault()` in it to take over the move. A form that saves first
and then calls `next()` is the typical case:

```tsx
const { next } = useAlertQueue();

<AlertCenter.nextButton
  onClick={(event) => {
    event.preventDefault();
    void save().then(next);
  }}
>
  Salvar
</AlertCenter.nextButton>;
```

## useAlertQueue

`useAlertQueue()` returns the queue of the dialog. It throws outside the dialog.

| Field / action                   | Meaning                                                                            |
| -------------------------------- | ---------------------------------------------------------------------------------- |
| `alerts`                         | The alerts of the queue, in the order they are shown.                              |
| `current`                        | The alert on screen.                                                               |
| `index`, `total`, `hasSeveral`   | Where the user is, from 0; the count; whether there is more than one alert.        |
| `isFirst`, `isLast`, `isRevisit` | Position flags. `isRevisit` is true for an alert already read in this dialog.      |
| `canDismiss`                     | Whether the dialog can be closed on this alert, from its importance.               |
| `next()`                         | Marks the current alert as seen and goes on. At the last one it closes the dialog. |
| `back()`                         | Goes to the previous alert.                                                        |
| `close()`                        | Marks the current alert as seen and closes the dialog, whatever its importance.    |

## Custom kinds of content

Write a component that renders the body and the footer of an alert, then
register it by its `type`.

```tsx
import type { AlertContentBase, AlertContentComponentProps, MarkdownAlertContent } from "@web/alert";
import { AlertCenter } from "@web/alert";

interface TermsFormContent extends AlertContentBase {
  type: "terms-form";
  termsUrl: string;
}

function TermsForm({ content }: AlertContentComponentProps<TermsFormContent>) {
  return (
    <>
      <AlertCenter.body>
        <a href={content.termsUrl} target="_blank" rel="noopener noreferrer">
          Ler os termos
        </a>
      </AlertCenter.body>
      <AlertCenter.footer>
        <AlertCenter.nextButton>Aceitar</AlertCenter.nextButton>
      </AlertCenter.footer>
    </>
  );
}

<AlertCenter
  alerts={alerts}
  contentComponents={{ "terms-form": TermsForm }}
/>;
```

`AlertCenter` is generic over the union of the app's contents. Its `alerts`
prop takes `AlertItem<TermsFormContent | MarkdownAlertContent>[]` when the app
uses both kinds. The keys of `contentComponents` are the custom `type`s, and
each component receives its own content narrowed to its type. `markdown` is
always available and cannot be replaced.

The example above is EXAMPLE code: no alert kind of the app is written yet.
The built-in kind is the model to follow (see `AlertMarkdownContent`).

## Exports

| Export                                                                                                      | What it is                                 |
| ----------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| `AlertCenter`, `AlertCenterProps`                                                                           | The dialog and its props.                  |
| `useAlertQueue`                                                                                             | The queue hook, for content components.    |
| `AlertItem`, `AlertQueueValue`                                                                              | The alert and the queue types.             |
| `AlertContentBase`, `MarkdownAlertContent`, `AlertImportance`, `AlertVariant`                               | The content types.                         |
| `alertImportances`, `alertVariants`                                                                         | The lists of values of the two unions.     |
| `AlertContentComponentProps`, `AlertContentComponents`                                                      | The prop type and the map of custom kinds. |
| `AlertBackButtonProps`, `AlertBodyProps`, `AlertFooterProps`, `AlertQueueDotsProps`, `AlertNextButtonProps` | The props of each part.                    |
