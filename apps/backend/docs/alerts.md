# Alerts

Notices shown to the signed-in users of the web app (release notes, a maintenance, a warning), written ahead as drafts and published together.

## An alert

- `type` and `content`: the kind of notice and what it shows. `content` is validated against the schema of its `type` (a Zod union in `@shared/routes`, `alertContent`) when it is created and when it is published. `markdown` is the built-in type.
- `locale`: the language of the text (`en` or `pt-BR`). A user receives only the alerts of their language, read from the language cookie (`en` when it is missing or unknown). To warn everyone, create one alert per language.
- `startsAt`: when it starts to show. Empty in a draft means "when it is published". A future date schedules the alert, with no job: the list only returns alerts whose start has passed.
- `endsAt`: when it stops being shown, required. It is the end of an event or of a maintenance; the web form suggests one day. A user never sees an old alert because it ended.
- `status`: `draft` or `published`.

## Flow

1. A manager creates drafts (`POST /alerts-manage`) and edits them (`PATCH /alerts-manage/:id`).
2. `POST /alerts-manage/publish` publishes several drafts in one call, all or none. It refuses an alert with invalid content or an end that has passed, and answers with the ids.
3. A published alert is immutable but for `endsAt` (a trigger in the database enforces it): ending it earlier, or extending it, is the only edit. A mistake is fixed by ending it and creating another.
4. `GET /alerts-manage` lists newest first, in pages of `limit` (default 20, at most 50): send the `meta.nextCursor` of a page as `cursor` to get the next one (`null` on the last). It filters by `phase` (draft, scheduled, active, ended), `locale`, `importance`, `variant` and `search` (part of the title, ignoring case; `%` and `_` are searched literally).
5. Only an admin deletes an alert (`DELETE /alerts-manage/:id`).
6. `GET /alerts` returns what is being shown now, cached for a few seconds per language; publishing, ending or deleting clears the cache.

## Seen

The browser remembers what each user has seen. A new user sees the alerts still running when they arrive, which the duration keeps few. If that becomes a problem, record the views in a table per user instead.

## Adding a type of content

1. Write its schema in `@shared/routes` next to `markdownAlertContent` (a `type` literal, `importance`, `title` and its own fields) and add it to the `alertContent` union. The types reach the API and the web app.
2. Register its component in the web app (`contentComponents` of `AlertCenter`, see the `@web/alert` docs).

An alert whose type the web app can't draw is skipped, so a new type can be deployed to the API before the app.
