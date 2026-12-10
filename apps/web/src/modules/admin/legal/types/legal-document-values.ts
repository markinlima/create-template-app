import type { LegalKind } from "@shared/routes/models";

/** What the form of a legal document holds. */
export interface LegalDocumentValues {
	kind: LegalKind;
	title: string;
	content: string;
	requiresAcceptance: boolean;
}
