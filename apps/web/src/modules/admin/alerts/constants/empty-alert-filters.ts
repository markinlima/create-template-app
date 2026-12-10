import { ALL_FILTER_VALUE, type AlertFiltersValues } from "@/modules/admin/alerts/types/alert-filters-values";

export const emptyAlertFilters: AlertFiltersValues = {
	search: "",
	phase: ALL_FILTER_VALUE,
	locale: ALL_FILTER_VALUE,
	importance: ALL_FILTER_VALUE,
	variant: ALL_FILTER_VALUE,
};
