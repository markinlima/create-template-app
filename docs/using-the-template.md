# Using the template

How to copy this template into a new project without losing the patterns it
already solves. Read it before copying anything.

## Mandatory patterns

These are not suggestions. Do not write your own version.

- **Authentication is Better Auth.** The backend configures it and exposes it
  as REST routes; the web uses the generated hooks of those routes (sign-in,
  sign-up, e-mail verification, sign-out, session). Never build a custom
  session, token or login flow.
- **Permissions are `@shared/authorization` (CASL).** The rules live in one
  place. The backend and the frontend both ask the same ability. In React, show
  or hide UI with `<Can>`, never with a hand-made role check. Read the
  package's `AGENTS.md` first.
- **User-facing text is a message** (`messages/`, Paraglide), never a literal
  string in a component.
- **Permission rules are business rules.** The roles and rules in the template
  are an example. Ask the user for the real ones.

## Markers

| Marker     | Meaning                                                     |
| ---------- | ----------------------------------------------------------- |
| `EXAMPLE:` | Working demo that shows the pattern. Adapt it or remove it. |
| `FIXME`    | Fake placeholder (text, asset, value). Replace it.          |

List them with `grep -rn "EXAMPLE:" .` and `grep -rn "FIXME" .`.

## What to keep, adapt or remove

| Feature                  | Where                                                                                                                             | Status   | Notes                                                                                                                                                                                         |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Permissions (CASL)       | `packages/shared/authorization`                                                                                                   | Adapt    | Replace the example `admin`/`user` roles and `ExamplePost` subject.                                                                                                                           |
| `<Can>` for React        | `packages/web/authorization`, example in `apps/web/src/routes/app/`                                                               | Keep     | `AbilityProvider` is mounted in the `/app` route; remove the `<Can>` example.                                                                                                                 |
| Backend and auth         | `apps/backend`                                                                                                                    | Optional | Skip it for an app with no backend.                                                                                                                                                           |
| Example route (403)      | `apps/backend/src/http/routes/users/delete-example-post.ts`, `packages/shared/routes/src/routes/api/users/delete-example-post.ts` | Remove   | Shows `abilityPlugin` + `assertCan`; delete it with the example roles, then regenerate the OpenAPI and the API layer.                                                                         |
| Lang                     | `packages/shared/lang`, `apps/web/src/modules/lang`                                                                               | Keep     | Mandatory for texts: the app writes its own messages (one file per area) for every locale the shared package lists; never literal strings. The settings page is the `EXAMPLE:`.               |
| Admin panel              | `apps/web/src/modules/admin`, `apps/web/src/routes/admin`                                                                         | Remove   | `EXAMPLE:` panel with a page per feature (legal documents, alerts, privacy, account). Move it to the project's own panel app, or delete it.                                                   |
| Alerts                   | `apps/backend/docs/alerts.md`, `apps/web/src/modules/alerts`                                                                      | Adapt    | Notices with a language, a period and drafts. Keep `markdown` and add the types the project needs; the `manager` role may keep them (`EXAMPLE:`).                                             |
| Privacy consent          | `apps/web/src/modules/privacy`                                                                                                    | Adapt    | The consent card, its switches and the tracking. Replace the texts (`modules/lang/messages/privacy.ts`) and the placeholders `FIXME`; raise `PRIVACY_CONSENT_VERSION` to ask everybody again. |
| Legal documents          | `apps/backend/docs/legal.md`, `apps/web/src/modules/legal`                                                                        | Adapt    | Terms of use, privacy policy, their acceptance and the account deletion. Replace the example texts (`bun run legal:seed`), the periods (`FIXME`) and the `manager` role.                      |
| Auth screens and session | `apps/web/src/modules/auth`, `routes/auth`, `hooks/custom-hook-options/user`                                                      | Optional | Remove them with a backend, together with the guard in `routes/app/route.tsx` and the `AbilityProvider`.                                                                                      |

## Checklist for the agent that copies

1. Read this file and the `AGENTS.md` of every workspace you copy.
2. Run `grep -rn "EXAMPLE:" .` and decide, per match, adapt or remove.
3. Keep the mandatory patterns above. If one does not fit the new app, stop and
   ask the user instead of replacing it.
4. Ask the user for the roles and rules before editing `definePermissions`.
5. Run lint, type-check and tests of every workspace you changed.
