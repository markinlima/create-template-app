import { m } from "@/gen/i18n/paraglide/messages";
import { PrivacyConsentCard } from "@/modules/privacy/components/privacy-consent-card";
import { useHasAnsweredPrivacyConsent } from "@/modules/privacy/hooks/use-has-answered-privacy-consent";
import { usePrivacyStore } from "@/modules/privacy/stores/privacy-store";
import type { PrivacyChoices } from "@/modules/privacy/types/privacy-choices";

/**
 * The question about the data, once for everybody who has not answered it (and again when `PRIVACY_CONSENT_VERSION` goes up). It never blocks
 * the page. The switches of the customizing step are a draft, not the saved choices: nothing is tracked before the answer.
 */
export function PrivacyConsentPopup() {
	const hasAnswered = useHasAnsweredPrivacyConsent();

	if (hasAnswered) {
		return null;
	}

	function answer(choices: PrivacyChoices) {
		usePrivacyStore.getState().answerConsent(choices);
	}

	return (
		<aside aria-label={m.privacy_consent_title()} className="fixed bottom-4 left-4 z-50 w-[calc(100%-2rem)] max-w-sm">
			<PrivacyConsentCard onAnswer={answer} />
		</aside>
	);
}
