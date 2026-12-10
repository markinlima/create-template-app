import type { CreateAlertBody } from "@shared/routes/api/alerts";

import type { AlertValues } from "@/modules/admin/alerts/types/alert-values";
import { toIsoFromLocalInput } from "@/utils/to-iso-from-local-input";

/** The body the API takes, from the values of the form: the markdown content, and the dates as ISO. */
export function toAlertBody({ locale, importance, variant, title, body, startsAt, endsAt }: AlertValues): CreateAlertBody {
	return {
		locale,
		content: { type: "markdown", importance, variant, title, body },
		startsAt: toIsoFromLocalInput(startsAt),
		endsAt: toIsoFromLocalInput(endsAt) ?? endsAt,
	};
}
