import { dayjs } from "@web/shared/lib";

import { getLocale } from "@/gen/i18n/paraglide/runtime";

/** A date for the people who read it, in the browser's time zone and the app's language (`31/01/2030 14:30`). `null` and `undefined` give a dash. */
export function formatDateTime(value: string | null | undefined) {
	if (!value) {
		return "—";
	}

	return dayjs(value).locale(getLocale().toLowerCase()).format("L LT");
}
