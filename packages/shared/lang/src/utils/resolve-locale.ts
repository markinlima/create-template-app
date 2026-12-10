import { baseLocale, type Locale, locales } from "../constants/locales";

/**
 * Turns a value that came from outside (a cookie, a header, a query) into a supported locale.
 *
 * @param value - Anything. Only a string that names a supported locale counts, ignoring case and surrounding spaces.
 * @returns The matching locale, or the base locale when there is no match.
 * @example
 * resolveLocale("pt-br"); // "pt-BR"
 * resolveLocale("fr"); // "en"
 */
export function resolveLocale(value: unknown): Locale {
  if (typeof value !== "string") {
    return baseLocale;
  }

  const wanted = value.trim().toLowerCase();

  return (
    locales.find((locale) => locale.toLowerCase() === wanted) ?? baseLocale
  );
}
