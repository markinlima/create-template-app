# Privacy consent

What a signed-in user chose about their data (the anonymous metrics and the use of their data), kept as proof and shared between their devices.

## How it works

- `privacy_consents` is insert-only: each answer is a new row (`consent_version`, `choices` as `jsonb`, `source`, `answered_at`). A database trigger refuses updates and deletes, so the history shows when a choice was given and when it was withdrawn.
- The current choice is the latest row. `GET /auth/session` and sign-in return it as `privacy` (`null` if the user never answered), cached for a few seconds and cleared when a new answer is saved.
- `POST /privacy/consents` saves an answer. The same version and choices again records nothing, so a device that syncs on every visit does not fill the history.
- The web keeps the most recent answer between the browser and the server (see the privacy section of the web `AGENTS.md`).

## Adding an option

1. Add the key to `privacyChoices` in `@shared/routes` (models/privacy).
2. Map it in `mappers/privacy.ts`. A row saved before the key existed reads as "no".
3. Add the switch in the web app and raise `PRIVACY_CONSENT_VERSION` to ask everybody again.

No migration is needed: `choices` is a map.

## Not stored

IP address and user agent, as with the legal acceptances. A visitor without an account is not recorded: the answer stays in their browser.
