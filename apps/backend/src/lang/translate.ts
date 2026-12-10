import type { Locale } from "@shared/lang";

import { getCurrentLocale } from "@/lib/locale-context";

import { type MessageKey, messages } from "./messages";

export interface TranslateOptions {
	/** The language of the text. Defaults to the language of the request being served (`en` outside one). */
	locale?: Locale;
	/** Values for the `{name}` marks of the text. */
	params?: Record<string, string | number>;
}

/** Whether `value` is a key of the messages: used for the error codes Better Auth raises, which are only known at run time. */
export function isMessageKey(value: string): value is MessageKey {
	return Object.hasOwn(messages.en, value);
}

/**
 * The text of a message in a language, with its `{name}` marks filled in.
 *
 * @param key - A key of `messages`.
 * @param options - See {@link TranslateOptions}.
 * @example
 * translate("email_deletion_requested_body", { locale: "pt-BR", params: { days: 30 } });
 */
export function translate(key: MessageKey, { locale = getCurrentLocale(), params }: TranslateOptions = {}) {
	const text = messages[locale][key];

	return params ? text.replace(/\{(\w+)\}/g, (mark, name: string) => String(params[name] ?? mark)) : text;
}
