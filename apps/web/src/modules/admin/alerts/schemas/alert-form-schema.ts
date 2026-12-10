import z from "zod";

import { alertImportance, alertLocale, alertVariant, MAX_ALERT_BODY_LENGTH, MAX_ALERT_TITLE_LENGTH } from "@shared/routes/models";

import { m } from "@/gen/i18n/paraglide/messages";

/** The form of a markdown alert. The end must be after the start, and the start is optional. */
export const alertFormSchema = z
	.object({
		locale: alertLocale,
		importance: alertImportance,
		variant: alertVariant,
		title: z.string().trim().min(1, m.admin_alerts_title_required()).max(MAX_ALERT_TITLE_LENGTH, m.admin_alerts_title_too_long()),
		body: z.string().min(1, m.admin_alerts_body_required()).max(MAX_ALERT_BODY_LENGTH, m.admin_alerts_body_too_long()),
		startsAt: z.string(),
		endsAt: z.string().min(1, m.admin_alerts_ends_required()),
	})
	.refine(({ startsAt, endsAt }) => !startsAt || Date.parse(endsAt) > Date.parse(startsAt), {
		message: m.admin_alerts_ends_after_start(),
		path: ["endsAt"],
	});
