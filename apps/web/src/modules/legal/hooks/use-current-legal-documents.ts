import { useGetLegalDocument } from "@/gen/api/hooks/useGetLegalDocument";
import { LEGAL_DOCUMENT_STALE_TIME_IN_MS } from "@/modules/legal/constants/legal-document-stale-time";

/**
 * The terms of use and the privacy policy in effect. `hasDocuments` is false while either is not published: there is then nothing to accept.
 * A missing document answers 404, which the app doesn't toast, so no retry and no error screen.
 */
export function useCurrentLegalDocuments() {
	const options = { query: { staleTime: LEGAL_DOCUMENT_STALE_TIME_IN_MS, retry: false } };

	const terms = useGetLegalDocument({ kind: "terms" }, options);
	const privacy = useGetLegalDocument({ kind: "privacy" }, options);

	return {
		terms: terms.data?.document,
		privacy: privacy.data?.document,
		isPending: terms.isPending || privacy.isPending,
		hasDocuments: !!terms.data && !!privacy.data,
	};
}
