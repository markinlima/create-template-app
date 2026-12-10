import type { PublishedLegalDocument } from "@/utils/legal/compute-legal-status";

/** The key of every published version (no text): they are a handful of rows, read by every session request. */
export const PUBLISHED_DOCUMENTS_KEY = "legal:published-documents";

/** The key of the last acceptance of a user. */
export function getLastAcceptanceKey(userId: string) {
	return `legal:last-acceptance:${userId}`;
}

/** A published version as it is kept in the cache: JSON has no dates. */
export type CachedPublishedLegalDocument = Omit<PublishedLegalDocument, "effectiveAt"> & { effectiveAt: string };

export function toCachedDocument(document: PublishedLegalDocument): CachedPublishedLegalDocument {
	return { ...document, effectiveAt: document.effectiveAt.toISOString() };
}

export function fromCachedDocument(document: CachedPublishedLegalDocument): PublishedLegalDocument {
	return { ...document, effectiveAt: new Date(document.effectiveAt) };
}
