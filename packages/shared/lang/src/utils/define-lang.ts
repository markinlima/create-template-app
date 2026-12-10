import type { LangConfig, LangOptions, Messages } from "../types/lang-options";

const DEFAULT_STRATEGY = ["cookie", "preferredLanguage", "baseLocale"] as const;

/**
 * Defines the languages of an app: where it is generated, how the language is chosen and the texts of every locale.
 * It only describes: `generateLang` (scripts) and `getParaglideOptions` (the Vite plugin) use the result.
 *
 * @param options - See {@link LangOptions}.
 * @returns The configuration, with the default strategy (the language cookie, then the browser language, then the base locale) filled in and the trailing slash of `output` removed.
 * @example
 * export const lang = defineLang({
 *   output: "./src/gen/i18n",
 *   locales: { en: { title: "Hi" }, "pt-BR": { title: "Oi" } },
 * });
 */
export function defineLang<TMessages extends Messages>(
  options: LangOptions<TMessages>,
): LangConfig {
  return {
    output: options.output.replace(/\/+$/, ""),
    strategy: options.strategy ?? [...DEFAULT_STRATEGY],
    cookieDomain: options.cookieDomain,
    locales: options.locales,
  };
}
