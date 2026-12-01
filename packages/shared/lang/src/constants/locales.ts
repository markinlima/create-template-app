/** The locale the texts are written in first. Every other locale is a translation of it. @defaultValue "pt-BR" */
export const baseLocale = "pt-BR";

/**
 * The locales every app must support. An app has a `messages/<locale>.json` for each one, with the same keys as the base locale:
 * `findMessageProblems` fails the build of the app that lacks one. Add a locale here and every app has to translate it.
 */
export const locales = ["pt-BR", "en"] as const;

export type Locale = (typeof locales)[number];
