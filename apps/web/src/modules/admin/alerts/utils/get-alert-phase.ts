import type { AlertPhase, ManagedAlertModel } from "@shared/routes/models";

export interface GetAlertPhaseOptions {
	/** The moment to compare the period with. @defaultValue the current time */
	now?: Date;
}

/**
 * Where an alert is in its life, for the list: a draft, scheduled for later, being shown, or over.
 * `isActive` is true only while it is being shown.
 */
export function getAlertPhase(
	{ status, startsAt, endsAt }: Pick<ManagedAlertModel, "status" | "startsAt" | "endsAt">,
	{ now = new Date() }: GetAlertPhaseOptions = {},
) {
	if (status === "draft") {
		return { key: "draft" as AlertPhase, variant: "warning" as const, isActive: false };
	}

	if (new Date(endsAt) <= now) {
		return { key: "ended" as AlertPhase, variant: "destructive" as const, isActive: false };
	}

	if (startsAt && new Date(startsAt) > now) {
		return { key: "scheduled" as AlertPhase, variant: "default" as const, isActive: false };
	}

	return { key: "active" as AlertPhase, variant: "default" as const, isActive: true };
}
