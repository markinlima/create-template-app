/** The value of a select that means "no filter". */
export const ALL_FILTER_VALUE = "all";

/** What the filters of the list hold: the title to search for and the choice of each select (`"all"`: no filter). */
export interface AlertFiltersValues {
	search: string;
	phase: string;
	locale: string;
	importance: string;
	variant: string;
}
