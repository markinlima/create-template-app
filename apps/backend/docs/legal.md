# Legal documents

How the terms of use and the privacy policy are kept, published and accepted.

## Documents

Two kinds, `terms` and `privacy`, each with its own line of versions, stored in the database (`legal_documents`) so the web pages read the text from the API and a manager publishes a new version without deploying.

- A **draft** can be created, edited and deleted. It is invisible to users.
- **Publishing** a draft gives it the next integer `version` of its kind, the sha256 of its text (`contentHash`), `publishedAt` and `effectiveAt`. From then on it is immutable: a trigger refuses any update, so the acceptances always point at the exact text a user agreed to.
- `effectiveAt` is now for the first version of a kind, and 15 days ahead for the next ones (`LEGAL_NOTICE_DAYS`), unless the publisher sends a date. A date in the past is moved to now.
- The **current** version of a kind is the highest published `version` whose `effectiveAt` has passed.
- `requiresAcceptance: false` marks a correction that doesn't change the meaning: users who accepted the previous version aren't asked again.
- A published version is fixed by publishing a new one. It can be deleted only if no user accepted it and it isn't the one in effect.

## Acceptance

`legal_acceptances` has one row per acceptance, with the two versions accepted, the hash of each text and where it happened (`sign-up` or `prompt`). Rows are only inserted: triggers refuse deletes and updates, except clearing `userId`. An account deleted for good is anonymized, not removed, so the acceptances keep pointing at it with no personal data left.

- The client sends the ids of the versions the user saw. The API accepts them only if they are the current ones (409 `legal.document_outdated` otherwise).
- At sign-up the body carries `legal`. It is required while both kinds have a version in effect, and ignored before that.
- An acceptance covers both documents. Nothing is pending until both kinds have a version in effect.

## Status in the session

`GET /auth/session` and `POST /auth/sign-in` answer `legal`: `accepted`, `enforced`, `pending` (the current version to show and send back) and `upcoming` (a version that takes effect later, to warn before it does). It is computed on each read from two cached lookups (the published versions and the user's last acceptance, `LEGAL_CACHE_TTL_IN_MS`); publishing, deleting and accepting clear their entries. With several instances a change is seen by the others after the TTL.

`enforced` is true when a pending acceptance is older than `LEGAL_ENFORCEMENT_GRACE_DAYS`. Until then the web shows a prompt that can't be closed; after that it redirects to a page of its own. Neither blocks the API.

## Routes

| Route                                                              | Who                                  |
| ------------------------------------------------------------------ | ------------------------------------ |
| `GET /legal/:kind`, `/versions`, `/versions/:version`              | public                               |
| `POST /legal/acceptances`                                          | a signed-in user                     |
| `GET/POST /legal-documents`, `GET/PATCH /:id`, `POST /:id/publish` | `LegalDocument` read, create, update |
| `DELETE /legal-documents/:id`                                      | `LegalDocument` delete               |

The permissions are in `@shared/authorization`: the `manager` role is an `EXAMPLE:` that keeps the documents; only an admin deletes them.

## Not here

- Nothing e-mails the users when a version is published; it needs a queue (`TODO:`).
- The deletion of accounts is in [account-deletion.md](account-deletion.md).

## Placeholders

The grace period, the example texts (`bun run legal:seed`) and the clause about changes are placeholders: a lawyer sets the real ones.

## Tests

The e2e specs of `routes/legal` and `routes/users` need the Postgres of `.env.test`. They empty the legal tables at the start and the end, because published documents can't be deleted by the API.
