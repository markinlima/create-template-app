import { dayjs } from "@web/shared/lib";

import { getLocale } from "@/gen/i18n/paraglide/runtime";

/** A date without the time, in the browser's time zone and the app's language (`31/01/2030`). */
export function formatDate(value: string) {
	return dayjs(value).locale(getLocale().toLowerCase()).format("L");
}
