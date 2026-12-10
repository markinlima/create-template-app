import type { PublishedLegalDocument } from "@/utils/legal/compute-legal-status";

import { getPublishedLegalDocuments } from "./get-published-legal-documents";

export interface CurrentLegalDocuments {
	terms: PublishedLegalDocument;
	privacy: PublishedLegalDocument;
}

/** The version in effect of each kind (the highest one), or `null` while either kind has none: then there is nothing to accept. */
export async function getCurrentLegalDocuments(now = new Date()): Promise<CurrentLegalDocuments | null> {
	const documents = await getPublishedLegalDocuments();

	const current = (kind: PublishedLegalDocument["kind"]) =>
		documents
			.filter((document) => document.kind === kind && document.effectiveAt.getTime() <= now.getTime())
			.reduce<PublishedLegalDocument | undefined>(
				(highest, document) => (!highest || document.version > highest.version ? document : highest),
				undefined,
			);

	const terms = current("terms");
	const privacy = current("privacy");

	return terms && privacy ? { terms, privacy } : null;
}
