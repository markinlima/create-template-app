# @web/theme overview

`@web/theme` is the theme system of the web apps. It defines what a theme is,
groups the app's themes, keeps the one the user chose, and applies it to the
page. It contains no theme: each app defines its own.

## The problem it solves

A themed app needs the same things every time: a typed definition of each
theme, a way to group themes by the level a user needs to use them, a stored
choice that survives a reload, and a fallback when the chosen theme is no
longer allowed (a plan that ended, for example). Writing that per app drifts.
`@web/theme` does it once, and the app keeps only its colors and its rules.

## What it does

- Types a theme: every color token is required, so a theme cannot forget one.
- Validates the app's themes when they are registered: no duplicated name, a
  default theme that exists, and a default that every user can use.
- Stores the user's choice (the theme name only), in the browser.
- Applies the theme to the `<body>`: a CSS variable per color, `data-theme` with
  the name, and `data-scheme` with `light` or `dark`.
- Falls back to the default theme while the chosen one is not allowed for the
  user's level, and keeps the choice for when the level comes back.

## What it does not do

- It does not contain colors, fonts or layout. The app's themes and its CSS do.
- It does not decide what a level means. A subscription or a role is mapped to
  a number by the app. The lib only compares numbers.
- It does not read the session, the router or any app state.
- It does not use React context. The state is one Zustand store.

## Where it sits

| Aspect      | Value                                                              |
| ----------- | ------------------------------------------------------------------ |
| Scope       | `packages/web/*`: a frontend-only lib, single entry (`@web/theme`) |
| Who imports | `apps/web`, in its theme module and its root provider              |
| Depends on  | React, Zustand (the store and the persistence)                     |

## Vocabulary

- **Theme**: `{ name, displayName, level, scheme, colors }`. `name` is its id.
- **Color tokens** (`ThemeColors`): the names of the colors every theme defines.
  Each becomes a CSS variable: `background` becomes `--background`.
- **Scheme**: `light` or `dark`. It is written to `data-scheme`.
- **Level**: the minimum user level that can use a theme. `0` is open to
  everyone. The default theme is always level `0`.
- **Registry**: the validated list of the app's themes, with lookups by name and
  by level.
- **Store**: the Zustand store holding the chosen theme name and the user's
  level. `persist` keeps only the name.
- **`ThemeProvider`**: gives the user's level to the store and applies the theme
  to the body.
- **`useTheme`**: reads the applied theme, the level and the actions.
