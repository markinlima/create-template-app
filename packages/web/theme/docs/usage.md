# @web/theme usage

## Install

Declare the lib in the app's `package.json` as a workspace dependency, then run
`bun install` at the root:

```json
"@web/theme": "workspace:*"
```

## Import

```ts
import {
  convertThemeToCss,
  createTheme,
  createThemeRegistry,
  defineTheme,
} from "@web/theme";
import type { Theme, ThemeColors, ThemeScheme, ThemeState } from "@web/theme";
```

## Define the themes

Each theme is a `defineTheme` call with every color token. The type checks that
none is missing, and keeps the literal `name` so the names can be typed.

```ts
import { defineTheme } from "@web/theme";

export const darkTheme = defineTheme({
  name: "dark",
  displayName: "Escuro",
  level: 0,
  scheme: "dark",
  colors: {
    background: "hsl(24 10% 8%)",
    foreground: "hsl(40 30% 95%)",
    // ...every other ThemeColors key
  },
});
```

Fields of a `Theme`:

| Field         | Type                | Meaning                                                                            |
| ------------- | ------------------- | ---------------------------------------------------------------------------------- |
| `name`        | `string` (literal)  | Unique id. It is what is stored for the user's choice.                             |
| `displayName` | `string`            | Name shown to the user, in the app's language.                                     |
| `level`       | `number`            | Minimum user level. `0` is available to everyone.                                  |
| `scheme`      | `"light" \| "dark"` | Written to `data-scheme` on the body, for the app's styles that follow the scheme. |
| `colors`      | `ThemeColors`       | Every color token. Each becomes a CSS variable on the body.                        |

The required tokens are listed in `ThemeColors`: the `destructive`, `success`,
`warn` and `info` families, `background`, `foreground`, `card`, `popover`,
`primary`, `secondary`, `muted`, `accent`, `border`, `input`, `ring`, and the
`sidebar` family. Each one has a `-foreground` or `-shadow` pair where the
app's styles need it.

## Create the registry

The registry groups the themes and validates them:

```ts
export const themeRegistry = createThemeRegistry({
  themes: [darkTheme, lightTheme],
  defaultThemeName: "dark",
});

export type ThemeName = (typeof themeRegistry.themes)[number]["name"];
```

| Option             | Meaning                                                                                      |
| ------------------ | -------------------------------------------------------------------------------------------- |
| `themes`           | Every theme of the app. Names must be unique.                                                |
| `defaultThemeName` | The theme used when nothing is stored or the stored one is not allowed. Must have level `0`. |

`createThemeRegistry` throws at startup when a name is duplicated, the default
does not exist, or the default is not level `0`. Those errors are programmer
errors: fix the themes, do not catch them.

The registry also answers:

| Member                             | Returns                                            |
| ---------------------------------- | -------------------------------------------------- |
| `getTheme(name)`                   | The theme with that name, or `undefined`.          |
| `getThemesByLevel(level)`          | The themes of exactly that level, dark ones first. |
| `levels`                           | Every level that has a theme, in ascending order.  |
| `isThemeAllowed(theme, userLevel)` | Whether the user's level can use the theme.        |
| `defaultTheme`                     | The default theme.                                 |

## Create the theme

Call `createTheme` once, in its own module:

```ts
export const { ThemeProvider, useTheme, store } = createTheme({
  registry: themeRegistry,
  storageKey: "app-theme",
});
```

| Option       | Meaning                                                                                                                   |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| `registry`   | The registry from the step above.                                                                                         |
| `storageKey` | The key where the chosen theme name is stored.                                                                            |
| `storage`    | Where the choice is stored. Default: `localStorage`, guarded. When it is blocked, the choice lasts until the page closes. |

It returns:

- `ThemeProvider`: takes `userLevel` and the children.
- `useTheme()`: returns `{ theme, userLevel, setTheme, isThemeAllowed }`. The
  theme is the one applied, not necessarily the one chosen. `setTheme(name)`
  returns `false` and changes nothing when the theme does not exist or the level
  is too low.
- `store`: the Zustand store. `store.getState()` reads the state outside React.

## Mount the provider

Mount `ThemeProvider` once, near the root, above everything that reads the theme:

```tsx
import { AppThemeProvider } from "@/core/themes/app-theme-provider";

<AppThemeProvider>{children}</AppThemeProvider>;
```

The app wraps the provider in its own component, which passes the user's level:

```tsx
export function AppThemeProvider({ children }: { children: ReactNode }) {
  return <ThemeProvider userLevel={userLevel}>{children}</ThemeProvider>;
}
```

The app's current wrapper passes `0`, so both themes are open to everyone. It is
a placeholder: derive the level from the user when a theme needs one.

## Read and change the theme

```tsx
const { theme, setTheme, isThemeAllowed } = useTheme();

<button onClick={() => setTheme("light")}>Tema claro</button>;
```

Use `useTheme` only in components that render the choice (a settings control).
The page itself already follows the theme through the CSS variables on the body.

## Apply the colors in CSS

The provider sets one CSS variable per color on the `<body>`, named after the
token (`--background`, `--primary`, ...). The app's stylesheet maps them to its
Tailwind colors in its `@theme` block:

```css
@theme inline {
  --color-background: var(--background);
  --color-primary: var(--primary);
}
```

`data-theme` and `data-scheme` are set on the body too, for styles that depend on
the theme's name or scheme.

## convertThemeToCss

`convertThemeToCss(colors)` turns a partial set of colors into CSS declarations
(`--background: ...;`). It is a helper for a stylesheet built from code, such as a
preview of a theme. The provider does not need it.

## Exports

| Export                                                               | What it is                              |
| -------------------------------------------------------------------- | --------------------------------------- |
| `defineTheme`                                                        | Types a theme.                          |
| `createThemeRegistry`, `CreateThemeRegistryOptions`, `ThemeRegistry` | The registry, its options and its type. |
| `createTheme`, `ThemeProviderProps`                                  | The provider, the hook and the store.   |
| `CreateThemeStoreOptions`                                            | The options of `createTheme`.           |
| `Theme`, `ThemeColors`, `ThemeScheme`                                | The theme types.                        |
| `ThemeState`                                                         | The shape of the store's state.         |
| `convertThemeToCss`                                                  | Colors to CSS declarations.             |
