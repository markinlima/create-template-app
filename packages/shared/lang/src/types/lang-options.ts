import type { baseLocale, Locale } from "../constants/locales";

/** The texts of one locale: a key (`settings_title`) and its text. Each app has its own keys. */
export type Messages = Record<string, string>;

/** Where a language is read from, in order: the first strategy that finds one wins. */
export type LocaleStrategy =
  | "cookie"
  | "baseLocale"
  | "globalVariable"
  | "preferredLanguage"
  | "localStorage"
  | "url";

/** The texts of every supported locale: the base locale defines the keys, and every other locale needs the same ones. */
export type LocalesMessages<TMessages extends Messages> = Record<
  typeof baseLocale,
  TMessages
> &
  Record<
    Exclude<Locale, typeof baseLocale>,
    Record<keyof NoInfer<TMessages>, string>
  >;

/** Options of `defineLang`. */
export interface LangOptions<TMessages extends Messages> {
  /** Folder, from the root of the app, where everything is generated (the project, the messages and the compiled code). Git-ignored. @example "./src/gen/i18n" */
  output: string;
  /**
   * Where the language comes from, in order.
   * @defaultValue ["cookie", "preferredLanguage", "baseLocale"]
   */
  strategy?: LocaleStrategy[];
  /** Domain of the language cookie. Leave it out for a cookie of the page's own host; set it (`.example.com`) when the API is on another subdomain and must read it. */
  cookieDomain?: string;
  /** The texts of every locale in `locales` of `@shared/lang`. A missing locale or key is a type error. */
  locales: LocalesMessages<TMessages>;
}

/** The configuration of an app, with the defaults filled in. */
export interface LangConfig {
  output: string;
  strategy: LocaleStrategy[];
  cookieDomain?: string;
  locales: Record<string, Messages>;
}
