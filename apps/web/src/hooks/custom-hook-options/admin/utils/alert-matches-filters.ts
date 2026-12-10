import type { ManagedAlertModel } from "@shared/routes/models";

import { getAlertPhase } from "@/modules/admin/alerts/utils/get-alert-phase";

export interface AlertFilters {
	phase?: string;
	locale?: string;
	importance?: string;
	variant?: string;
	search?: string;
}

export interface AlertMatchesFiltersOptions {
	alert: ManagedAlertModel;
	/** The filters the list was asked with (the params of its query key). */
	filters: AlertFilters;
	now?: Date;
}

/** Whether an alert belongs in a list asked with those filters. It mirrors what the API filters, so a patched list stays what the API would answer. */
export function alertMatchesFilters({ alert, filters, now = new Date() }: AlertMatchesFiltersOptions) {
	const { phase, locale, importance, variant, search } = filters;

	return (
		(!phase || getAlertPhase(alert, { now }).key === phase) &&
		(!locale || alert.locale === locale) &&
		(!importance || alert.content.importance === importance) &&
		(!variant || (alert.content.variant ?? "info") === variant) &&
		(!search || alert.content.title.toLowerCase().includes(search.toLowerCase()))
	);
}
