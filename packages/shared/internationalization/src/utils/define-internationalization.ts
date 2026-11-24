import type {
  InternationalizationConfig,
  InternationalizationOptions,
  Messages,
} from "../types/internationalization-options";

const DEFAULT_STRATEGY = [
  "localStorage",
  "preferredLanguage",
  "baseLocale",
] as const;

/**
 * Defines the internationalization of an app: where it is generated, how the language is chosen and the texts of every locale.
 * It only describes: `generateInternationalization` (scripts) and `getParaglideOptions` (the Vite plugin) use the result.
 *
 * @param options - See {@link InternationalizationOptions}.
 * @returns The configuration, with the default strategy filled in and the trailing slash of `output` removed.
 * @example
 * export const internationalization = defineInternationalization({
 *   output: "./src/gen/i18n",
 *   locales: { "pt-BR": { title: "Oi" }, en: { title: "Hi" } },
 * });
 */
export function defineInternationalization<TMessages extends Messages>(
  options: InternationalizationOptions<TMessages>,
): InternationalizationConfig {
  return {
    output: options.output.replace(/\/+$/, ""),
    strategy: options.strategy ?? [...DEFAULT_STRATEGY],
    locales: options.locales,
  };
}
