import { and, eq, gt, lte } from "drizzle-orm";

import type { AlertPhase } from "@shared/routes/models";
import { alerts } from "@backend/db/schema";

export interface GetAlertPhaseConditionOptions {
	phase: AlertPhase;
	/** The moment the phases are measured at. */
	now: Date;
}

/** The SQL condition of an alert phase: a draft, scheduled (starts later), active (started and not ended) or ended. */
export function getAlertPhaseCondition({ phase, now }: GetAlertPhaseConditionOptions) {
	const published = eq(alerts.status, "published");

	switch (phase) {
		case "draft":
			return eq(alerts.status, "draft");
		case "scheduled":
			return and(published, gt(alerts.startsAt, now));
		case "active":
			return and(published, lte(alerts.startsAt, now), gt(alerts.endsAt, now));
		case "ended":
			return and(published, lte(alerts.endsAt, now));
	}
}
