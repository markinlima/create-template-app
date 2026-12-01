# Overview of `@shared/internationalization`

## What it is

`@shared/internationalization` defines the languages every app of the repo supports, once, and the tool that turns an app's
texts into typed code. It holds **no texts**. Each app writes its own texts, as a TypeScript object, next to the code that shows them.

## The problem it solves

Apps must support the same set of locales, and each app's texts must have the same keys in every locale. Without a shared
definition, a locale could be added to one app and forgotten in another, or a key could be missing in one language and
fail only at runtime. This package makes both a build-time error.

## What it does not do

- It does not hold texts. Texts live in the app (`apps/web` keeps them in its `modules/internationalization`).
- It does not render anything. The compiled code is used by the app through the Paraglide Vite plugin.
- It does not decide which locales exist alone. Changing the list is a decision for the project: it makes every app translate something.

## Where it sits

| Aspect         | Value                                                                                                            |
| -------------- | ---------------------------------------------------------------------------------------------------------------- |
| Scope          | `@shared/*`: the main entry is usable by every runtime; the `./node` entry is for scripts and tests only         |
| Who imports it | `apps/web`: its internationalization module, its generation script and its Vite config                           |
| Depends on     | `@inlang/paraglide-js` (the compiler), `@inlang/plugin-message-format` (pinned, devDependency), `@shared/config` |

## Main concepts

| Term              | Meaning                                                                                                                                        |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Base locale       | The locale the texts are written in first (`pt-BR`). Its keys define the keys of every other locale.                                           |
| Supported locales | The list every app must implement (`pt-BR` and `en` today). A locale missing in an app is a type error and a generation error.                 |
| Messages          | The texts of one locale: a flat object from a key (`settings_title`) to a text.                                                                |
| Configuration     | What `defineInternationalization` returns: the output folder, the strategy and the messages.                                                   |
| Strategy          | Where the language comes from, in order (for example `localStorage`, then `preferredLanguage`, then `baseLocale`).                             |
| Generation        | Writes the messages as JSON, builds an inlang project, and compiles it into typed code in the output folder. Rewritten each time, git-ignored. |
| `m.<key>()`       | The typed function the app calls for each key. An unknown key is a type error.                                                                 |
