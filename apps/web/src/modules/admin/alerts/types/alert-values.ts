import type { AlertImportance, AlertLocale, AlertVariant } from "@shared/routes/models";

/** What the form of a markdown alert holds. The dates are the values of `datetime-local` inputs, so they are strings. */
export interface AlertValues {
	locale: AlertLocale;
	importance: AlertImportance;
	variant: AlertVariant;
	title: string;
	body: string;
	/** Empty: the alert starts when it is published. */
	startsAt: string;
	endsAt: string;
}
