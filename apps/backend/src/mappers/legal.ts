import type { LegalDocumentModel, LegalDocumentSummaryModel } from "@shared/routes/models";
import type { LegalDocument } from "@backend/db/schema";

/** The columns of a legal document a list needs: everything but its text. */
export type LegalDocumentSummaryRow = Omit<LegalDocument, "content" | "contentHash" | "createdBy" | "updatedAt">;

/** The public summary of a legal document, without its text. */
export function toLegalDocumentSummaryModel(document: LegalDocumentSummaryRow): LegalDocumentSummaryModel {
	return {
		id: document.id,
		kind: document.kind,
		status: document.status,
		version: document.version,
		title: document.title,
		requiresAcceptance: document.requiresAcceptance,
		effectiveAt: document.effectiveAt?.toISOString() ?? null,
		publishedAt: document.publishedAt?.toISOString() ?? null,
		createdAt: document.createdAt.toISOString(),
	};
}

/** The public legal document, with its text. */
export function toLegalDocumentModel(document: Omit<LegalDocument, "createdBy" | "updatedAt">): LegalDocumentModel {
	return {
		...toLegalDocumentSummaryModel(document),
		content: document.content,
		contentHash: document.contentHash,
	};
}
