import { desc, eq } from "drizzle-orm";

import type { PrivacyChoicesModel, PrivacyConsentSource } from "@shared/routes/models";
import { db } from "@backend/db";
import { privacyConsents } from "@backend/db/schema";

import { cache } from "@/lib/cache";
import { toPrivacyConsentModel } from "@/mappers/privacy";
import { isSamePrivacyConsent } from "@/utils/privacy/is-same-privacy-consent";

import { getLastPrivacyConsentKey } from "./get-last-privacy-consent";

export interface SavePrivacyConsentOptions {
	userId: string;
	consentVersion: number;
	choices: PrivacyChoicesModel;
	source: PrivacyConsentSource;
}

/**
 * Records the answer of a user about their data. Answering the same again (the same version and choices) records nothing and returns the
 * latest one, so a device that syncs on every visit doesn't fill the history.
 */
export async function savePrivacyConsent({ userId, consentVersion, choices, source }: SavePrivacyConsentOptions) {
	// NOTE: read from the database, not the cache, so a stale entry never hides a change
	const [last] = await db
		.select()
		.from(privacyConsents)
		.where(eq(privacyConsents.userId, userId))
		.orderBy(desc(privacyConsents.answeredAt), desc(privacyConsents.id))
		.limit(1);

	if (last && isSamePrivacyConsent(last, { consentVersion, choices })) {
		return toPrivacyConsentModel(last);
	}

	const [saved] = await db.insert(privacyConsents).values({ userId, consentVersion, choices, source }).returning();

	if (!saved) {
		throw new Error("The privacy consent was not saved.");
	}

	await cache.delete(getLastPrivacyConsentKey(userId));

	return toPrivacyConsentModel(saved);
}
