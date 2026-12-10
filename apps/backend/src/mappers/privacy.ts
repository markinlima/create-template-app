import type { PrivacyConsentModel } from "@shared/routes/models";
import type { PrivacyConsent } from "@backend/db/schema";

/** The public answer about the data. One line per option: a new option is added here too, and a row saved before it existed reads as "no". */
export function toPrivacyConsentModel(consent: PrivacyConsent): PrivacyConsentModel {
	return {
		consentVersion: consent.consentVersion,
		choices: {
			anonymousMetrics: consent.choices.anonymousMetrics === true,
			improveWithMyData: consent.choices.improveWithMyData === true,
		},
		source: consent.source,
		answeredAt: consent.answeredAt.toISOString(),
	};
}
