import { locales } from "@shared/lang";

import { cache } from "@/lib/cache";

export function getActiveAlertsKey(locale: string) {
	return `alerts:active:${locale}`;
}

/** Clears the cached alerts of every language. Call it after anything that publishes, ends or deletes an alert. */
export async function clearActiveAlerts() {
	await Promise.all(locales.map((locale) => cache.delete(getActiveAlertsKey(locale))));
}
