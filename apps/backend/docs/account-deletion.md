# Account deletion

How an account is deleted: the user confirms with a code sent to their e-mail, the account waits out a grace period, and then it is anonymized.

## The flow

1. `POST /auth/request-account-deletion` (signed in) sends a code to the e-mail of the account.
2. `POST /auth/delete-account` with the code and an optional reason: the account becomes `marked_for_deletion`, the request is recorded in `account_deletions` with `deletesAt` (now plus `ACCOUNT_DELETION_GRACE_DAYS`), every session ends and an e-mail tells the user.
3. During the grace period the account can't have a session. **Signing in again with the password cancels the deletion**: the account is `active` again and the request gets `cancelledAt`. An e-mail tells the user that it was cancelled. There is no admin route to restore an account: add one if the project needs it (for example while there is no password recovery).
4. When `deletesAt` passes, `deleteExpiredAccounts` anonymizes the account (the `delete-expired-accounts` cron job, every day at midnight): name, e-mail, username and image are replaced or cleared, the credentials and sessions are deleted, `status` is `deleted` and the request gets `deletedAt`.

The row of the user is kept, so what points at it keeps working. The legal acceptances stay with it as the proof of what was accepted.

## Why a code and not the password

The code proves access to the mailbox of the account, works for an account with no password, and doesn't ask a stolen session for something it can't have. It is the same code type as the e-mail verification: Better Auth has no custom type.

## Placeholders

- `ACCOUNT_DELETION_GRACE_DAYS` is a `FIXME`: the period is a legal decision.
- TODO: when the project has content or files of the user (an avatar in the storage, posts), `deleteExpiredAccounts` has to decide what goes with the account. The template has none, so it only clears the data of the user row.

## The job

It is a file of `src/cron/`, built with `createCronjob` and registered in `server.ts` through the `cron` plugin of Elysia (`@elysia/cron`), not in `app.ts`, so the tests that build the app never load the scheduler. Under test the job is paused and `executeForTesting` runs it. Every backend instance runs its own schedule; the job is idempotent, so two runs at once do no harm.
