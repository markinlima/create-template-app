import { db } from "@backend/db";
import { legalAcceptances } from "@backend/db/schema";

import { ConflictError } from "@/errors/http/conflict-error";
import { cache } from "@/lib/cache";

import { getCurrentLegalDocuments } from "./get-current-legal-documents";
import { getLastLegalAcceptance } from "./get-last-legal-acceptance";
import { getLastAcceptanceKey } from "./legal-cache";

export interface RecordLegalAcceptanceOptions {
	userId: string;
	/** The ids of the versions the user saw. */
	termsDocumentId: string;
	privacyDocumentId: string;
	source: "sign-up" | "prompt";
}

/**
 * Records that a user accepted the current terms of use and privacy policy.
 *
 * @throws ConflictError (`legal.document_outdated`) when the ids are not the current versions: the user saw a version that is no longer
 * the current one, so the client must show the new one before asking again.
 */
export async function recordLegalAcceptance({ userId, termsDocumentId, privacyDocumentId, source }: RecordLegalAcceptanceOptions) {
	const current = await getCurrentLegalDocuments();

	if (!current || current.terms.id !== termsDocumentId || current.privacy.id !== privacyDocumentId) {
		throw new ConflictError("Os termos foram atualizados. Leia a versão atual para continuar.", { code: "legal.document_outdated" });
	}

	const last = await getLastLegalAcceptance(userId);

	if (last?.termsDocumentId === termsDocumentId && last.privacyDocumentId === privacyDocumentId) {
		return;
	}

	await db.insert(legalAcceptances).values({
		userId,
		termsDocumentId,
		privacyDocumentId,
		termsHash: current.terms.contentHash,
		privacyHash: current.privacy.contentHash,
		source,
	});

	await cache.delete(getLastAcceptanceKey(userId));
}
