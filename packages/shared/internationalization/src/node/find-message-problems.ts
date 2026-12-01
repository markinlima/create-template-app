import { baseLocale, locales } from "../constants/locales";
import type { InternationalizationConfig } from "../types/internationalization-options";

/** Options of {@link findMessageProblems}. */
export interface FindMessageProblemsOptions {
  /** The texts of the app, by locale. */
  locales: InternationalizationConfig["locales"];
}

/**
 * Checks that an app implements every supported locale: all of them present, the same keys as the base locale, no empty
 * message and no locale that is not supported. The types already ask for this; this is the check for what they can't see.
 *
 * @param options - See {@link FindMessageProblemsOptions}.
 * @returns One line per problem; empty when the app is complete.
 */
export function findMessageProblems({
  locales: messagesByLocale,
}: FindMessageProblemsOptions) {
  const problems: string[] = [];
  const baseKeys = Object.keys(messagesByLocale[baseLocale] ?? {});

  for (const locale of locales) {
    const messages = messagesByLocale[locale];

    if (!messages) {
      problems.push(`${locale}: the locale is missing`);
      continue;
    }

    const keys = Object.keys(messages);

    for (const key of baseKeys.filter((key) => !keys.includes(key))) {
      problems.push(`${locale}: missing the key ${key}`);
    }

    for (const key of keys.filter((key) => !baseKeys.includes(key))) {
      problems.push(
        `${locale}: has the key ${key}, which ${baseLocale} does not`,
      );
    }

    for (const key of keys.filter((key) => messages[key]?.trim() === "")) {
      problems.push(`${locale}: the message ${key} is empty`);
    }
  }

  const supported: readonly string[] = locales;

  for (const locale of Object.keys(messagesByLocale).filter(
    (locale) => !supported.includes(locale),
  )) {
    problems.push(`${locale}: not a supported locale`);
  }

  return problems;
}
