# Overview of `@shared/routes`

## What it is

`@shared/routes` is the API contract of the monorepo. It holds the Zod schemas of the models (the public shape of an
entity), the validators of the fields, and the request and response shape of each operation. The backend imports them to
validate requests and to document the OpenAPI spec. Any client that wants the same wire format imports them too.

## The problem it solves

The backend and the clients must agree on the same shapes. Keeping the contract in one package means a change to a
request or a response is made once, and TypeScript types are inferred from the same schemas that validate the wire.

## What it does not do

- It does not run a server. The routes themselves (handlers, Elysia plugins) live in `apps/backend`.
- It does not map database rows. The backend maps a row to a model in its own mappers, so an internal column never
  reaches the contract.
- It does not hold the business rules. Permissions live in `@shared/authorization`.
- It has no test suite yet. The backend's end-to-end tests cover the contracts through the routes.

## Where it sits

| Aspect         | Value                                                                                             |
| -------------- | ------------------------------------------------------------------------------------------------- |
| Scope          | `@shared/*`: usable by every runtime, including the frontends                                     |
| Who imports it | `apps/backend` (routes, plugins, mappers, error handler), `@shared/authorization`, and any client |
| Depends on     | Zod only, at runtime. Dev: `@types/bun`, `typescript`                                             |

## Layers

| Layer               | Folder        | What it holds                                                                                                               |
| ------------------- | ------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Models              | `models/`     | The public shape of an entity (`userModel`), named for the OpenAPI document.                                                |
| Validators          | `validators/` | The rules of the fields (`authValidator.password()`), reused by the bodies of several operations.                           |
| Operation contracts | `routes/api/` | The `Query`, `Params`, `Body` and `Response` of one operation, composed from the layers above.                              |
| Schemas             | `schemas/`    | The OpenAPI enums, for the frontend cache helpers.                                                                          |
| Utilities           | `utils/`      | `ref` (names a schema in the OpenAPI document), `getModels` (the registry of named models), and the cursor pagination type. |

## Main concepts

| Term              | Meaning                                                                                                                        |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Model             | A schema tagged with `.meta(ref("Name"))`: it becomes a named component `#/components/schemas/Name` in the OpenAPI document.   |
| `ref`             | The helper that tags a model with its name.                                                                                    |
| Registry          | `getModels()`: the named models the backend registers, so a route can refer to a model by its name.                            |
| Operation         | One endpoint, named `<verb>-<resource>` (for example `sign-in`). Its file exports its `Body`, `Response`, `Query` or `Params`. |
| Body input        | `z.input` type of a request body: the shape a client sends, before parsing and transforms.                                     |
| Response type     | `z.infer` type of a response: the shape after parsing.                                                                         |
| Response envelope | A response nests its data under a named property (`{ user }`, `{ items }`), never at the root.                                 |
| `dataShape`       | Whether a response is a DTO (a model) or a custom shape. The frontend uses it to pick its cache.                               |
| `paginationType`  | How a list is paginated: `none`, `full`, `cursor` or `page`.                                                                   |
