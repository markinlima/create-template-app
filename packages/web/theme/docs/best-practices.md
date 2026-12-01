# @web/theme best practices

## Recipes from the app

### Two themes, both free

The app defines a dark and a light theme, both at level `0`, and registers them
with `dark` as the default. The provider gets `userLevel={0}` from a small
wrapper, so every user can use both:

```tsx
export function AppThemeProvider({ children }: { children: ReactNode }) {
  return <ThemeProvider userLevel={0}>{children}</ThemeProvider>;
}
```

The wrapper is marked FIXME in the app: when a theme needs a plan or a role,
the level is derived from the user there.

### A paid theme

A theme for a plan is a level above `0`. The app maps the plan to a number and
passes it as `userLevel`:

```tsx
const userLevel = user.plan === "pro" ? 1 : 0;

<ThemeProvider userLevel={userLevel}>{children}</ThemeProvider>;
```

Then the paid theme is `level: 1` in its `defineTheme`. When the plan ends, the
level drops to `0`. The theme is no longer applied, the default is, and the
user's choice is kept: it comes back when the level does.

## Levels

- Use a small set of levels that match what the product sells or gives
  (`0` for everyone, `1` for a plan, `2` for an upper plan). The lib does not
  know what they mean.
- Keep the default theme at `0`. The registry refuses another value.
- Do not compute the level inside the lib. It is a plain number from the app.

## Persistence

- Only the theme name is stored, under `storageKey`. Colors are never stored, so
  a theme change in code reaches the user at the next load.
- Give the key a name the app owns (`app-theme`), so another app on the same
  host does not read it.
- When the stored name is no longer a theme, or is no longer allowed, the default
  is used. Nothing needs to be migrated by hand.
- `localStorage` can be blocked (private mode, disabled site data). Then the
  choice lasts until the page closes, and nothing throws.
- To test, pass `storage` with an in-memory `StateStorage`, instead of relying on
  `localStorage`.

## Common mistakes

| Mistake                                                | What happens                                            | Fix                                                |
| ------------------------------------------------------ | ------------------------------------------------------- | -------------------------------------------------- |
| A color token missing from a theme                     | `defineTheme` rejects the theme                         | Add the token; every theme defines all of them     |
| A `defaultThemeName` with `level` above `0`            | `createThemeRegistry` throws at startup                 | Make the default `level: 0`                        |
| Two themes with the same `name`                        | `createThemeRegistry` throws                            | Rename one                                         |
| Calling `createTheme` in several modules               | several stores, the choice is not shared                | Call it once, in one module, and import from there |
| `ThemeProvider` below a component that reads the theme | the component renders before the body has the variables | Mount the provider above everything that reads it  |
| Reading the level from the session inside the lib      | the lib must not know the session                       | Pass `userLevel` from the app                      |
| Hardcoding a color in a component                      | it does not follow the theme                            | Use a token class (`bg-background`)                |

## Edge cases

- While the chosen theme is not allowed, `useTheme().theme` is the default and
  `useTheme().userLevel` is the real level. Show the chosen name only when it is
  allowed, or show a notice.
- `setTheme` returns `false` for an unknown name or a theme above the level.
  Check the return value before showing "saved".
- The body gets the variables in a layout effect, so a level or theme change
  lands before the browser paints.
- `applyThemeToBody` returns a function that removes what it set. The provider
  returns it from its layout effect, so it runs when the theme changes.

## Testing tips

- The store is tested with an in-memory `storage`, because `bun test` has no
  `localStorage`.
- `applyThemeToBody` is tested with a fake target (a map-backed `style` and
  attributes), no DOM.
- `useTheme` is read with `renderToStaticMarkup`, so only the initial state is
  covered. The layout effects of `ThemeProvider` need a client render, which
  needs a DOM library the repo does not have yet; ask before adding one.
- Run `bun run test` and `bun run ts:check` in this package after a change, and
  `ts:check` in `apps/web`, which imports the themes.
