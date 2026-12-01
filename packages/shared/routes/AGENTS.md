# `@shared/routes` – AI Instructions

## What it is

The API contract of the template: Zod schemas for the models, the validators of the fields, and the request and response
shape of each operation. The backend (`apps/backend`, Elysia) imports them, and so does any client that wants the same wire format.
It is the generic example of the OpenAPI abstraction: a copy of this package with the domains of a real project replaces the placeholders.

## Main technologies

- **Zod 4** (`zod`): every contract is a Zod schema; TypeScript types are inferred from them.
- **TypeScript** (strict), **Bun** runtime, **Biome** for lint.

## Useful scripts

Run from inside `packages/shared/routes`:

| Script     | What it does                                     |
| ---------- | ------------------------------------------------ |
| `lint`     | Type-check + Biome check; run after every change |
| `ts:check` | `bun check`                                      |
| `lint:fix` | Biome check with automatic fixes                 |

## Contributor rules

- **Changing a schema changes the wire contract for every client at once.** Grep for the import before editing.
- Dates are ISO strings (`z.iso.datetime()`), never `Date`. Models never expose internal columns.
- A response nests its data under a named property (`{ user }`), never at the root.
- Validation messages are user-facing and written in Brazilian Portuguese (pt-BR); identifiers and comments are in English.
- No `any`: use `unknown`.
- The OpenAPI tags in `models/openapi.ts` are a FIXME placeholder list: replace them with the project's domains.

## Docs

- [docs/overview.md](docs/overview.md) — what the package is, the layers (models, validators, operations), its concepts.
- [docs/usage.md](docs/usage.md) — import paths, how the backend and clients use the contracts, names for OpenAPI.
- [docs/best-practices.md](docs/best-practices.md) — recipes from the backend, adding operations and models, pitfalls.
