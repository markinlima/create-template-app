import type { ListManagedAlertsQueryParams } from "@/gen/api/models/ListManagedAlerts";
import { ALL_FILTER_VALUE, type AlertFiltersValues } from "@/modules/admin/alerts/types/alert-filters-values";

/** The query of the list from the filters: what is "all" or empty is left out, so it is not part of the request or of the cache key. */
export function toAlertListParams({ search, phase, locale, importance, variant }: AlertFiltersValues) {
	const params: ListManagedAlertsQueryParams = {};
	const trimmedSearch = search.trim();

	if (trimmedSearch) {
		params.search = trimmedSearch;
	}

	if (phase !== ALL_FILTER_VALUE) {
		params.phase = phase as ListManagedAlertsQueryParams["phase"];
	}

	if (locale !== ALL_FILTER_VALUE) {
		params.locale = locale as ListManagedAlertsQueryParams["locale"];
	}

	if (importance !== ALL_FILTER_VALUE) {
		params.importance = importance as ListManagedAlertsQueryParams["importance"];
	}

	if (variant !== ALL_FILTER_VALUE) {
		params.variant = variant as ListManagedAlertsQueryParams["variant"];
	}

	return params;
}
