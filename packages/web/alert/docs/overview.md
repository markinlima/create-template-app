# @web/alert overview

`@web/alert` shows the notices of a web app (release notes, a warning, a form to
agree to something) in one dialog, page by page. Each notice is shown only once
per user, and its level of importance decides how the user can close the dialog.

## The problem it solves

An app sometimes needs to tell every user something before they go on: what is
new, a change in the terms, a notice that must be read. Showing it in a dialog
means building the paging, the "seen" memory, the closing rules and the wait on
an important button, every time. `@web/alert` does that once. The app only
provides the list of alerts.

## What it does

- Shows the alerts not seen yet, in one dialog that stays open from one alert
  to the next.
- Orders them: the most important first, then the order of the list.
- Remembers the alerts seen, in the browser under a key, and can tell the app
  when one is seen.
- Decides how each alert can be closed, from its importance.
- Draws a built-in kind of content (markdown text), and lets the app register
  its own kinds (a terms form, a survey).

## What it does not do

- It does not fetch the alerts. The app gives it the list.
- It does not know where an alert comes from or who the user is. The key of the
  user (for the "seen" memory) comes from the app.
- It does not decide what "agree" means. An alert that needs an action is a
  custom kind of content, and the app writes it.
- It does not show a dialog on its own outside the `AlertCenter`. It has no
  global state.

## Where it sits

| Aspect      | Value                                                                                                |
| ----------- | ---------------------------------------------------------------------------------------------------- |
| Scope       | `packages/web/*`: a frontend-only lib, single entry (`@web/alert`)                                   |
| Who imports | `apps/web`, which mounts `AlertCenter` in its app route                                              |
| Depends on  | `@web/ui` (the dialog, buttons), `@tanstack/markdown` (the markdown kind), Lucide, Tailwind Variants |

## Vocabulary

- **Alert** (`AlertItem`): `{ id, content }`. The `id` identifies it for the "seen"
  memory; it must not change.
- **Content**: what the alert shows. It has a `type` that picks the component
  that draws it, an `importance`, a `title` and an optional `variant`.
- **Kind** (content type): one `type` and its component. `markdown` is built in.
- **Importance**: `low`, `medium` or `high`. It decides how the alert closes and
  how long its button waits.
- **Queue**: the alerts to show, fixed when the dialog opens. `useAlertQueue()`
  gives the queue to the content components.
- **Seen**: an alert is seen when the user goes past it, or closes the dialog
  on it. A seen alert is not shown again.
- **`AlertCenter`**: the component the app mounts once. Its parts (`body`,
  `footer`, `nextButton`, `backButton`, `dots`) are used by the content
  components.
