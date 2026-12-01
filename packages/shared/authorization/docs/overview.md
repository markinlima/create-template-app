# Overview of `@shared/authorization`

## What it is

`@shared/authorization` is the single place where "who can do what" is defined for the monorepo. It is built on
[CASL](https://casl.js.org) (`@casl/ability`, Mongo-style conditions). From a user, it builds an ability: a set of
rules that answers `can(action, subject)`.

## The problem it solves

Permission rules live in one package, so the backend and the web app ask the same questions with the same answers.
The backend enforces them; the web app uses them to show or hide UI. Neither app writes its own permission logic.

## What it does not do

- It does not authenticate. The user comes from the session, handled by the apps.
- It does not hold React code. The React binding (`<Can>`, the provider and the hook) lives in
  [`@web/authorization`](../../../web/authorization/AGENTS.md), so this package stays framework-free.
- It does not decide the business rules. The rules are a demo (`EXAMPLE:`) until the project defines its own roles and subjects.

## Where it sits

| Aspect         | Value                                                                                            |
| -------------- | ------------------------------------------------------------------------------------------------ |
| Scope          | `@shared/*`: usable by every runtime, including the frontends                                    |
| Who imports it | `apps/backend` (through an Elysia plugin and an assert helper) and `@web/authorization`          |
| Depends on     | `@shared/routes` (the `UserModel` type), `@shared/config`, `@shared/utils`, Zod, `@casl/ability` |

## Main concepts

| Term         | Meaning                                                                                                                |
| ------------ | ---------------------------------------------------------------------------------------------------------------------- |
| Ability      | The object built for one user. It answers `can` and `cannot`.                                                          |
| Action       | What the user wants to do: `manage`, `create`, `read`, `update`, `delete` (`appActions`). `manage` means every action. |
| Subject      | What the action targets: `all`, a type name such as `"ExamplePost"`, or an object carrying the fields the rules check. |
| Rule         | One `can` or `cannot` statement, with optional conditions. Rules are read in order, and later rules win in CASL.       |
| Role         | A string on the user (`user.role`). `definePermissions` chooses the rules by role.                                     |
| Default deny | A role with no rule, and any user with an unverified e-mail, gets nothing.                                             |
