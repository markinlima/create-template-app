# Overview of `@shared/utils`

## What it is

`@shared/utils` holds small, generic, domain-free helpers shared by the apps, the workers and the packages. It has array
and string helpers, Zod preprocessing helpers, mention parsing, image-size math, type-level helpers, and the support code
of the test scripts.

## The problem it solves

Several workspaces need the same small function (de-duplicating an array, trimming the strings of an environment object,
running a test script the same way). One package keeps one copy, tested once, instead of several slightly different ones.

## What it does not do

- It holds no domain knowledge: no user, no post, no product rule. Domain code belongs in the workspace that owns it.
- It has no workspace dependencies beyond `@shared/config` (TypeScript) and Zod.
- It does not run the tests. It provides the runner that each workspace's test script calls.

## Where it sits

| Aspect         | Value                                                                                                                                |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Scope          | `@shared/*`: the main entry must run in the browser, in React Native and in Bun. Node or Bun-only code stays under the `test` entry. |
| Who imports it | `@shared/env` (the formatter), the web form lib (`@web/form`), the web app (a script and tests), and test files of several libs      |
| Depends on     | `@shared/config` (TypeScript), Zod, and `@types/bun` and `typescript` for development                                                |

## Entries

| Entry                | What it is                                                                                                                                     |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `@shared/utils`      | The runtime helpers: batches, de-duplication, truncation, random pick, resize math, mentions, the Zod string helpers, the URL template helper. |
| `@shared/utils/ts`   | Type-only helpers. They have no runtime output.                                                                                                |
| `@shared/utils/test` | The test runner builder (`createTestScript`), the global stubs and `waitFor`. For test files and test scripts only.                            |

## Main concepts

| Term          | Meaning                                                                                                             |
| ------------- | ------------------------------------------------------------------------------------------------------------------- |
| Mention       | A reference to an id written as `<@uuid>` in a text. The UUID must be version 4 or 7.                               |
| Preprocessing | A function that turns the raw input (an environment object, a form value) into a clean one before Zod validates it. |
| Test script   | The `scripts/unit.ts` file of a workspace. It maps the arguments to a `bun test` run with `NODE_ENV=test`.          |
