import type { PrivacyConsentSource } from "@shared/routes/models";

/** The answer of the user to the privacy question, and under which version of it. */
export interface PrivacyConsent {
	/** When the user answered, as an ISO date. */
	answeredAt: string;
	/** The `PRIVACY_CONSENT_VERSION` that was asked. */
	consentVersion: number;
	/** Where it was given: the consent card, or the switches of the settings page. */
	source: PrivacyConsentSource;
}
