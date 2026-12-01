# Best practices for `@shared/routes`

## Recipes from the backend

- **One contract per operation.** Each route of `apps/backend` imports the `Body`, `Params` or `Response` of its operation from
  this package, and the file names match (`sign-in.ts` in both places).
- **Map before you respond.** The backend turns a database row into a model with its mappers. The response holds the
  model, so an internal column never leaks.
- **Errors use one model.** The error handler of the backend builds its body from `errorModel`, and a route refers to it by its
  name (`"ErrorModel"`), so every error response has the same shape: status, message, `retryable` and an optional machine-readable `code`.
- **Permissions check in the route.** The contract only describes the request. A demo route (`delete-example-post`) shows the
  parameters of a route guarded by `@shared/authorization`.

## Recommended patterns

- **Compose, don't repeat.** Reuse `userModel` and the validators. Do not redefine an entity's shape inline in an operation.
- **Nest the data.** Respond with `{ user }` or `{ items }`, never with the data at the root. This leaves room for `meta` and
  for later fields.
- **Use the input type for requests** (`z.input`) and the inferred type for responses (`z.infer`), so a client sends what the
  schema accepts and reads what it returns after the transforms.
- **Write the user-facing messages in pt-BR.** Validation messages reach the screen. Identifiers and comments stay in English.
- **Keep the OpenAPI enums in sync.** Add a tag to `openApiTag` and to the backend's `DocumentDecoration` type, together.

## Adding things

- **A new operation:** add a folder under `routes/api/<resource>/` with an `index.ts` that re-exports its files, and one file
  for the operation. Wire it in the backend with its route rules.
- **A new model:** add it with `ref("<Name>Model")`, export it from the models index, and register it in `getModels()` under
  the same name.
- **A new validator:** add it to the validators, and keep the `MIN_*` and `MAX_*` constants next to it.

## Common mistakes

- **Changing a schema without grepping for its use.** A change changes the wire contract for every client at once.
- **A `ref` model missing from `getModels()`.** The `$ref` does not resolve in the OpenAPI document, and the routes cannot refer to it.
- **A resource folder without an `index.ts`.** The `api/<resource>` path does not resolve.
- **Using `usernameValidator` as a value.** It is a function: call `usernameValidator()`.
- **Parsing dates as `Date`.** Dates are ISO strings: use `z.iso.datetime()`.
- **Leaving `FIXME` placeholders.** The OpenAPI tags are a placeholder list for the example domains. Replace them with the project's domains.

## Edge cases

- `getModels()` removes `$ref` and `allOf` from the copies it registers, to avoid circular references. The originals keep them.
- The contract for `sign-in` accepts either an e-mail or a username in one field.
- Sign-in checks only the length of the password. The full password rules apply when a user chooses one (sign-up).

## Testing tips

- Schema rules (a malformed body, a value out of range) can get a `*.unit.spec.ts` next to the schema when the package needs one.
- The backend's end-to-end tests cover the contracts through the routes. Start there for behavior that involves a request.
