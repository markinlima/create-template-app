import { eq } from "drizzle-orm";

import { db } from "@backend/db";
import { legalDocuments } from "@backend/db/schema";

import { LEGAL_CACHE_TTL_IN_SECONDS } from "@/constants/legal";
import { cache } from "@/lib/cache";
import type { PublishedLegalDocument } from "@/utils/legal/compute-legal-status";

import { type CachedPublishedLegalDocument, fromCachedDocument, PUBLISHED_DOCUMENTS_KEY, toCachedDocument } from "./legal-cache";

/** Every published version of both kinds, without their text. Cached for a few seconds; publishing or deleting a version clears the cache. */
export async function getPublishedLegalDocuments() {
	const cached = await cache.get<CachedPublishedLegalDocument[]>(PUBLISHED_DOCUMENTS_KEY);

	if (cached) {
		return cached.map(fromCachedDocument);
	}

	const rows = await db
		.select({
			id: legalDocuments.id,
			kind: legalDocuments.kind,
			version: legalDocuments.version,
			requiresAcceptance: legalDocuments.requiresAcceptance,
			effectiveAt: legalDocuments.effectiveAt,
			contentHash: legalDocuments.contentHash,
		})
		.from(legalDocuments)
		.where(eq(legalDocuments.status, "published"));

	const documents: PublishedLegalDocument[] = [];

	for (const row of rows) {
		// NOTE: a published row always has these (check constraint); the type is nullable because a draft doesn't
		if (row.version !== null && row.effectiveAt !== null && row.contentHash !== null) {
			documents.push({ ...row, version: row.version, effectiveAt: row.effectiveAt, contentHash: row.contentHash });
		}
	}

	await cache.set({ key: PUBLISHED_DOCUMENTS_KEY, value: documents.map(toCachedDocument), ttlInSeconds: LEGAL_CACHE_TTL_IN_SECONDS });

	return documents;
}

/** Drops the cached versions, after a version was published or deleted. */
export async function clearPublishedLegalDocuments() {
	await cache.delete(PUBLISHED_DOCUMENTS_KEY);
}
