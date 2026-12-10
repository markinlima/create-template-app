import { desc, eq } from "drizzle-orm";

import { db } from "@backend/db";
import { legalAcceptances } from "@backend/db/schema";

import { LEGAL_CACHE_TTL_IN_SECONDS } from "@/constants/legal";
import { cache } from "@/lib/cache";
import type { AcceptedLegalDocuments } from "@/utils/legal/compute-legal-status";

import { getLastAcceptanceKey } from "./legal-cache";

/** The two versions a user accepted last, or `null` if they never accepted. Cached for a few seconds; an acceptance clears the user's entry. */
export async function getLastLegalAcceptance(userId: string) {
	const key = getLastAcceptanceKey(userId);
	const cached = await cache.get<AcceptedLegalDocuments | null>(key);

	if (cached !== undefined) {
		return cached;
	}

	const [row] = await db
		.select({ termsDocumentId: legalAcceptances.termsDocumentId, privacyDocumentId: legalAcceptances.privacyDocumentId })
		.from(legalAcceptances)
		.where(eq(legalAcceptances.userId, userId))
		.orderBy(desc(legalAcceptances.acceptedAt), desc(legalAcceptances.id))
		.limit(1);

	const accepted: AcceptedLegalDocuments | null = row ?? null;

	await cache.set({ key, value: accepted, ttlInSeconds: LEGAL_CACHE_TTL_IN_SECONDS });

	return accepted;
}
