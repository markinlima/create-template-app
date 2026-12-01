# Usage of `@shared/routes`

## Install

Declare the workspace in the consumer's `package.json`:

```json
"dependencies": {
  "@shared/routes": "workspace:*"
}
```

## Import paths

| Import path                     | What it contains                                                                                                                                    |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@shared/routes/api/<resource>` | The contract of each operation of a resource: `<operation>Body`, `<operation>Response`, `<operation>Query` or `<operation>Params`, and their types. |
| `@shared/routes/models`         | `errorModel`, `userModel`, `sessionModel`, `healthModel`, the enums `openApiTag`, `dataShape`, `paginationType`, and their types.                   |
| `@shared/routes/validators`     | `authValidator`, `usernameValidator`, and the `MIN_*` and `MAX_*` constants.                                                                        |
| `@shared/routes/utils`          | `ref`, `getModels`, and the type `CursorPaginationMeta`.                                                                                            |
| `@shared/routes/schemas`        | The OpenAPI enums only (`openApiTag`, `dataShape`, `paginationType`), for the frontend cache helpers.                                               |

The `api/<resource>` path points to that resource's `index.ts`.

## Validate a request body

The backend uses the body contract of the operation in its route:

```ts
import { signInBody, signInResponse } from "@shared/routes/api/auth";

// in an Elysia route of apps/backend
// .post("/sign-in", handler, {
//   body: signInBody,
//   response: { 200: signInResponse, 401: "ErrorModel" },
// })
```

Types for a client:

```ts
import type { SignInBody, SignInResponse } from "@shared/routes/api/auth";

const body: SignInBody = { emailOrUsername: "user@example.com", password: "a-password" };
```

`SignInBody` is the input type (what the client sends); `SignInResponse` is the inferred output type (what it receives).

## Use a model

```ts
import type { UserModel } from "@shared/routes/models";

function greet(user: UserModel) {
  return `Olá, ${user.name}`;
}
```

## Use a validator

`authValidator` groups the field rules as functions, and `usernameValidator` is a function too:

```ts
import { authValidator, usernameValidator } from "@shared/routes/validators";

const email = authValidator.email(); // a Zod schema: trims and lower-cases the e-mail
const password = authValidator.password(); // 8 to 128 characters
const username = usernameValidator(); // 3 to 30 characters: lowercase letters, digits, "_" and "."
```

Call them with `()`. Sign-in uses `authValidator.currentPassword()`, which only limits the length, so a password set
under older rules still works.

## Name a model for OpenAPI

Tag a model with `ref` and register it in the registry:

```ts
import z from "zod";
import { ref } from "@shared/routes/utils";

export const postModel = z
  .object({ id: z.string(), title: z.string() })
  .meta(ref("PostModel"));
```

```ts
import { getModels } from "@shared/routes/utils";

app.model(getModels());
```

The registry in `getModels` lists each named model under the same name as its `ref`. Add the model there too, or a route
cannot refer to it by name. The backend registers the result with `app.model(getModels())`.

## Pagination meta

```ts
import type { CursorPaginationMeta } from "@shared/routes/utils";

const meta: CursorPaginationMeta = { nextCursor: null }; // null on the last page
```
