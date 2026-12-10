export interface ResolveEffectiveDateOptions {
	now: Date;
	/** Whether the kind already has a published version: the first one needs no notice period. */
	hasPreviousVersion: boolean;
	noticeDays: number;
	/** The date the publisher chose. */
	requested?: Date;
}

const DAY_IN_MS = 24 * 60 * 60 * 1000;

/** The date a version takes effect: the one chosen (never in the past), or now for a first version, or after the notice period. */
export function resolveEffectiveDate({ now, hasPreviousVersion, noticeDays, requested }: ResolveEffectiveDateOptions) {
	if (requested) {
		return requested.getTime() < now.getTime() ? now : requested;
	}

	return hasPreviousVersion ? new Date(now.getTime() + noticeDays * DAY_IN_MS) : now;
}
