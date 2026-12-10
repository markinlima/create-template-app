import type { LegalDocumentModel } from "@shared/routes/models";

/** Identifies the versions on the screen, so what the user read is tied to those versions and not to the next ones. */
export function getLegalDocumentsKey(documents: Array<Pick<LegalDocumentModel, "id"> | undefined>) {
	return documents.map((document) => document?.id ?? "").join("|");
}
