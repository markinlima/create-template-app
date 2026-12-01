import type { LangConfig, LangOptions, Messages } from "../types/lang-options";

const DEFAULT_STRATEGY = [
  "localStorage",
  "preferredLanguage",
  "baseLocale",
] as const;

/**
 * Defines the languages of an app: where it is generated, how the language is chosen and the texts of every locale.
 * It only describes: `generateLang` (scripts) and `getParaglideOptions` (the Vite plugin) use the result.
 *
 * @param options - See {@link LangOptions}.
 * @returns The configuration, with the default strategy filled in and the trailing slash of `output` removed.
 * @example
 * export const lang = defineLang({
 *   output: "./src/gen/i18n",
 *   locales: { "pt-BR": { title: "Oi" }, en: { title: "Hi" } },
 * });
 */
export function defineLang<TMessages extends Messages>(
  options: LangOptions<TMessages>,
): LangConfig {
  return {
    output: options.output.replace(/\/+$/, ""),
    strategy: options.strategy ?? [...DEFAULT_STRATEGY],
    locales: options.locales,
  };
}
