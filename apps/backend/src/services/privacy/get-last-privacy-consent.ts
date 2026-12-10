import { desc, eq } from "drizzle-orm";

import type { PrivacyConsentModel } from "@shared/routes/models";
import { db } from "@backend/db";
import { privacyConsents } from "@backend/db/schema";

import { PRIVACY_CACHE_TTL_IN_SECONDS } from "@/constants/privacy";
import { cache } from "@/lib/cache";
import { toPrivacyConsentModel } from "@/mappers/privacy";

export function getLastPrivacyConsentKey(userId: string) {
	return `privacy:last-consent:${userId}`;
}

/** The latest answer of a user about their data, or `null` if they never gave one. Cached for a few seconds; saving an answer clears the entry. */
export async function getLastPrivacyConsent(userId: string) {
	const key = getLastPrivacyConsentKey(userId);
	const cached = await cache.get<PrivacyConsentModel | null>(key);

	if (cached !== undefined) {
		return cached;
	}

	const [row] = await db
		.select()
		.from(privacyConsents)
		.where(eq(privacyConsents.userId, userId))
		.orderBy(desc(privacyConsents.answeredAt), desc(privacyConsents.id))
		.limit(1);

	const consent = row ? toPrivacyConsentModel(row) : null;

	await cache.set({ key, value: consent, ttlInSeconds: PRIVACY_CACHE_TTL_IN_SECONDS });

	return consent;
}
