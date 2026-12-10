import { DEFAULT_ALERT_DURATION_IN_HOURS } from "@/modules/admin/alerts/constants/default-alert-duration-in-hours";
import type { AlertValues } from "@/modules/admin/alerts/types/alert-values";
import { toLocalInputValue } from "@/utils/to-local-input-value";

/** The values of a new alert: it starts when published and lasts one day from now. */
export function getDefaultAlertValues(now = new Date()): AlertValues {
	return {
		locale: "pt-BR",
		importance: "low",
		variant: "info",
		title: "",
		body: "",
		startsAt: "",
		endsAt: toLocalInputValue(now, DEFAULT_ALERT_DURATION_IN_HOURS),
	};
}
