/**
 * The locale every other one falls back to, and the one whose keys define the keys of every app's messages. It is the language the
 * browser and the API use when the language of the user is missing or unknown.
 * @defaultValue "en"
 */
export const baseLocale = "en";

/**
 * The locales every app must support. An app has a `messages/<locale>.json` for each one, with the same keys as the base locale:
 * `findMessageProblems` fails the build of the app that lacks one. Add a locale here and every app has to translate it.
 */
export const locales = ["en", "pt-BR"] as const;

export type Locale = (typeof locales)[number];

/**
 * Name of the cookie that holds the language of the user. The web app writes it and the API reads it, so both agree on the language.
 * @defaultValue "PARAGLIDE_LOCALE"
 */
export const localeCookieName = "PARAGLIDE_LOCALE";
