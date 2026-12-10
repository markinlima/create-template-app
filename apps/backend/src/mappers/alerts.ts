import { type AlertContent, type AlertModel, alertContent, alertLocale, type ManagedAlertModel } from "@shared/routes/models";
import type { Alert } from "@backend/db/schema";

/** The alert a user receives. The content was validated when it was saved, so a row that no longer matches its schema is dropped by the caller. */
export function toAlertModel(alert: Alert): AlertModel | null {
	const content = alertContent.safeParse({ ...alert.content, type: alert.type });

	if (!content.success) {
		return null;
	}

	return { id: alert.id, content: content.data, endsAt: alert.endsAt.toISOString() };
}

/** The alert as the people who keep them see it. `null` when the stored row no longer matches the schemas (see {@link toAlertModel}). */
export function toManagedAlertModel(alert: Alert): ManagedAlertModel | null {
	const content = alertContent.safeParse({ ...alert.content, type: alert.type });
	const locale = alertLocale.safeParse(alert.locale);

	if (!content.success || !locale.success) {
		return null;
	}

	return {
		id: alert.id,
		locale: locale.data,
		status: alert.status,
		content: content.data,
		startsAt: alert.startsAt?.toISOString() ?? null,
		endsAt: alert.endsAt.toISOString(),
		publishedAt: alert.publishedAt?.toISOString() ?? null,
		createdAt: alert.createdAt.toISOString(),
	};
}

/** Splits the content of an alert in its `type` (a column, to filter by) and the rest (the jsonb), which is how a row stores it. */
export function toAlertRowContent(content: AlertContent) {
	const { type, ...rest } = content;

	return { type, content: rest };
}
