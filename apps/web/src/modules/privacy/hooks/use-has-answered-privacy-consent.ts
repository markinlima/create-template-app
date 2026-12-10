import { usePrivacyStore } from "@/modules/privacy/stores/privacy-store";
import { hasAnsweredPrivacyConsent } from "@/modules/privacy/utils/has-answered-privacy-consent";

/** Whether the visitor already answered the privacy question under the current version of it. */
export function useHasAnsweredPrivacyConsent() {
	return usePrivacyStore((state) => hasAnsweredPrivacyConsent(state.consent));
}
