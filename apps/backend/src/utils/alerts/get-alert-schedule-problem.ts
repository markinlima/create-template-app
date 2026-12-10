export interface GetAlertScheduleProblemOptions {
	/** When the alert starts to show, or `null` when it starts as it is published. */
	startsAt: Date | null;
	endsAt: Date;
	/** The moment of the publication. */
	now: Date;
}

/**
 * What is wrong with the period of an alert about to be published, or `null` when it is fine: `ends_before_start` when it ends
 * before (or when) it starts, and `already_ended` when its end has passed, so nobody would ever see it.
 */
export function getAlertScheduleProblem({ startsAt, endsAt, now }: GetAlertScheduleProblemOptions) {
	if (startsAt && endsAt <= startsAt) {
		return "ends_before_start";
	}

	if (endsAt <= now) {
		return "already_ended";
	}

	return null;
}
