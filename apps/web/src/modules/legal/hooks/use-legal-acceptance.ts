import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { useAcceptLegalDocuments } from "@/gen/api/hooks/useAcceptLegalDocuments";
import { getLegalDocumentQueryKey } from "@/gen/api/hooks/useGetLegalDocument";
import { useCurrentLegalDocuments } from "@/modules/legal/hooks/use-current-legal-documents";
import { getLegalDocumentsKey } from "@/modules/legal/utils/get-legal-documents-key";

/**
 * What the screens that ask for the acceptance share: the documents, whether the user read them to the end, and the acceptance.
 * Reading counts for the versions on the screen: if they change, the user has to read again.
 */
export function useLegalAcceptance() {
	const queryClient = useQueryClient();
	const { terms, privacy, isPending, hasDocuments } = useCurrentLegalDocuments();
	const { mutateAsync, isPending: isAccepting } = useAcceptLegalDocuments();
	const [readKey, setReadKey] = useState<string>();

	const documentsKey = getLegalDocumentsKey([terms, privacy]);

	function markAsRead() {
		setReadKey(documentsKey);
	}

	/** Sends the acceptance of the versions on the screen. Answers whether it was recorded; the API error is already toasted. */
	async function accept() {
		if (!terms || !privacy) {
			return false;
		}

		try {
			await mutateAsync({ data: { termsDocumentId: terms.id, privacyDocumentId: privacy.id } });

			return true;
		} catch {
			// NOTE: a 409 means the versions changed under the user: read them again, the next ones have to be read to the end
			await queryClient.invalidateQueries({ queryKey: getLegalDocumentQueryKey({ kind: "terms" }).slice(0, 1) });

			return false;
		}
	}

	return {
		terms,
		privacy,
		isPending,
		hasDocuments,
		isAccepting,
		hasRead: readKey === documentsKey,
		markAsRead,
		accept,
	};
}
