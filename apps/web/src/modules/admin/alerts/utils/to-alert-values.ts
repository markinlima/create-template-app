import type { ManagedAlertModel } from "@shared/routes/models";

import type { AlertValues } from "@/modules/admin/alerts/types/alert-values";
import { toLocalInputValue } from "@/utils/to-local-input-value";

/** The values of the form from an alert the API returned. Only the markdown type has a form for now. */
export function toAlertValues({ locale, content, startsAt, endsAt }: ManagedAlertModel): AlertValues {
	return {
		locale,
		importance: content.importance,
		variant: content.variant ?? "info",
		title: content.title,
		body: content.body,
		startsAt: startsAt ? toLocalInputValue(new Date(startsAt)) : "",
		endsAt: toLocalInputValue(new Date(endsAt)),
	};
}
