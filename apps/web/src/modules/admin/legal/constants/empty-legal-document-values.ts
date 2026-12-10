import type { LegalDocumentValues } from "@/modules/admin/legal/types/legal-document-values";

export const emptyLegalDocumentValues: LegalDocumentValues = {
	kind: "terms",
	title: "",
	content: "",
	requiresAcceptance: true,
};
