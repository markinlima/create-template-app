import type { LegalStatusModel } from "@shared/routes/models";

import { computeLegalStatus } from "@/utils/legal/compute-legal-status";

import { getLastLegalAcceptance } from "./get-last-legal-acceptance";
import { getPublishedLegalDocuments } from "./get-published-legal-documents";

/** Where a user stands against the current legal documents. It reads only the two cached lookups, so it is cheap on every session request. */
export async function getLegalStatus(userId: string): Promise<LegalStatusModel> {
	const [documents, accepted] = await Promise.all([getPublishedLegalDocuments(), getLastLegalAcceptance(userId)]);

	return computeLegalStatus({ documents, accepted, now: new Date() });
}
