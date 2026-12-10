import { AsyncLocalStorage } from "node:async_hooks";

import { baseLocale, type Locale } from "@shared/lang";

const storage = new AsyncLocalStorage<Locale>();

/**
 * Runs `run` with `locale` as the language of everything it awaits. It exists for code that can't receive the request, such as the
 * hook Better Auth calls to send an e-mail: that code reads the language with {@link getCurrentLocale}.
 */
export function runWithLocale<TResult>(locale: Locale, run: () => TResult) {
	return storage.run(locale, run);
}

/** The language of the request being served, or `en` outside of {@link runWithLocale}. */
export function getCurrentLocale() {
	return storage.getStore() ?? baseLocale;
}
