# Web SPA — AI Instructions

## What it is

Template of a React single-page app (client only) built with [Vite](https://vite.dev/) and [TanStack Router](https://tanstack.com/router). It is the only web template.

## Setup specific to the SPA

- `index.html` + `src/main.tsx` are the entry; the `<title>`/description of the first paint live in `index.html`. The browser renders every page; the server never renders the content.
- `vite.config.ts` — `@tanstack/router-plugin` (reads `tsr.config.json`), the PWA (`src/lib/vite/setup-pwa.ts`), the Sentry source maps and the Nitro server. The build goes to `dist/`: the client files in `dist/client/` and the server in `dist/server/`.
- The server is `@web/server` (`server/web-server.config.ts`, Bun preset via Nitro). It serves the build from memory, sets the cache and security headers of each kind of file, and answers `/healthz`.
- SEO: `@web/seo` (`src/lib/seo/seo.ts`) writes the site tags into `index.html` at build. A route with `staticData: { prerender: true, seo }` gets its own `index.html` with its tags, and a route with data gets its tags from a file of `server/routes/` (see the [seo rule](../../.agents/rules/web/structure/seo.md)).
- `@web/update` checks the build: the build writes a build id file and the app asks for a new one, so an old tab knows a new version was published.
- `src/router.tsx` exports `createRouter({ queryClient })`; `src/routes/__root.tsx` renders `<HeadContent />` and the providers.
- `lib/env/client.ts` is the only env (`VITE_*`); use `clientEnv`, never `import.meta.env` directly.
- `lib/axios` and `lib/tanstack-query` are plain browser code (one `QueryClient` for the tab).

## Project structure (`src/`)

The folders of the app (`server/`, `src/`, the global folders and the modules) are described in [folder structure](../../.agents/rules/web/structure/folder-structure.md).

## Useful scripts

Run from this folder:

- `bun run dev` — dev server (regenerates the route tree and image types first)
- `bun run build` / `bun run serve` — production build / preview
- `bun run build:prepare` — generate route tree, image types and the API layer; run it on a fresh clone and in CI
- `bun run ts:check` — TypeScript; `bun run lint` — Biome (run after every change); `bun run test` — `bun test` (unit tests in `src/`, `server/` and `scripts/`); `bun run test:integration` builds the app, starts the server of the build and asks it; `bun run test:all` runs both
- `bun run tool:kubb` — regenerate the API layer; `bun run script:generate-openapi` — pull a fresh `openapi.json` from the backend
- `bun run script:optimize-images` — convert images to WebP and regenerate image types
- `bun run docker:build` — build the production image (from the repo root as context)

## Libs

Base UI components, forms, theme, toasts, alerts, infinite list, analytics, ad blocker detection, the SEO and the server of the build, the update checker and shared hooks/utils come from `packages/web/*` (`@web/*`); each has an `AGENTS.md`. App-specific code stays here; libs stay generic. The rules for the web live in `.agents/rules/web/`.

## Authentication

Better Auth runs in the backend; the web never talks to it directly. It uses the REST routes of the API through the generated hooks (`useSignIn`, `useSignUp`, `useVerifyEmail`, `useRequestEmailVerification`, `useSignOut`, `useGetSession`). **Never write a session, token or login flow by hand.**

- The session is a cached query: the `/app` guard reads it with `getSession(queryClient)` (`modules/auth/utils/get-session.ts`), and sign-in, sign-out and e-mail verification keep it up to date in `hooks/custom-hook-options/user/`. An unverified e-mail is sent to `/auth/verify-email`.
- Forms: `modules/auth/components/` (`login-form`, `sign-up-form`, `verify-email-form`, `sign-out-button`), validated with the schemas of `@shared/routes/api/auth`.
- Permissions: `AbilityProvider` is mounted in the `/app` route with the session user; show or hide UI with `<Can>` from `@web/authorization`. The `<Can>` in `/app` is an `EXAMPLE:`.
- An app with no backend removes `modules/auth`, `routes/auth`, `routes/app`'s guard and the `user` hook options (see [using the template](../../docs/using-the-template.md)).

## Lang

The locales are defined once, in [`@shared/lang`](../../packages/shared/lang/AGENTS.md); the texts are this app's own, in `src/modules/lang`: one file per area in `messages/` (`settings.ts`, `languages.ts`...), joined in `lang.ts` with `defineLang`. Every supported locale is required, with the same keys (a type error, a failing build and a test otherwise). The module also holds `components/language-setting.tsx`.

`bun run type:generate-messages` (run by `dev` and `build:prepare`) writes the inlang project and compiles it with [Paraglide](https://inlang.com/m/gerre34r/library-inlang-paraglideJs) into `src/gen/i18n` (generated, git-ignored, never edited). The app reads the typed `m.<key>()` from `@/gen/i18n/paraglide/messages`; the Vite plugin recompiles in `dev` and `build`.

- **Every user-facing text is a message**, added to every locale. Keys are `snake_case`, grouped by prefix (`settings_`, `auth_`). A new area is a new file in `messages/`, joined in `lang.ts`.
- The language comes from the user's choice (the `PARAGLIDE_LOCALE` cookie, which the API reads too), then the browser, then the base locale (`en`, also the fallback of the API) (`strategy` in `lang.ts`, the app's own); the URL is not localized. `setLocale` reloads the page.
- A Vite build (the integration tests run one) rewrites `src/gen/i18n/paraglide` as virtual modules, which `tsc` can't read: run `bun run type:generate-messages` again before a type-check.
- Every page of the app and of the admin panel is translated, one `messages/` file per area (`common`, `auth`, `status`, `landing`, `admin`...). A file with tests must not import `m`: the generated messages are virtual modules that only Vite resolves.

## Placeholders

Every page, text and asset is a placeholder (`FIXME`), and `openapi.json` is the one of the backend template.

## Memory

Check `.agents/memory/` before working here (testing setup).
