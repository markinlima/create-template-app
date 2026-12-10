import { PRIVACY_CONSENT_VERSION } from "@/modules/privacy/constants/privacy-consent-version";
import type { PrivacyConsent } from "@/modules/privacy/types/privacy-consent";

/** Whether the user already answered the privacy question under the current version of it. */
export function hasAnsweredPrivacyConsent(consent: PrivacyConsent | null) {
	return !!consent && consent.consentVersion >= PRIVACY_CONSENT_VERSION;
}
