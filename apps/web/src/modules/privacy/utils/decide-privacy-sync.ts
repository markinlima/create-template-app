import type { PrivacyConsentModel } from "@shared/routes/models";

import type { PrivacyChoices } from "@/modules/privacy/types/privacy-choices";
import type { PrivacyConsent } from "@/modules/privacy/types/privacy-consent";

export interface DecidePrivacySyncOptions {
	/** What this browser has. */
	local: { choices: PrivacyChoices; consent: PrivacyConsent | null };
	/** The latest answer the server has for the signed-in user, or `null`. */
	server: PrivacyConsentModel | null;
}

/**
 * What a signed-in browser does with its answer about the data and the one of the server: `push` sends the local one, `pull` takes the server's,
 * `none` leaves both. The most recent answer wins, so the other devices of the user follow the last choice they made. The same version and
 * choices on both sides is `none`, whatever the dates say: that is what stops a device from sending back what it just received.
 */
export function decidePrivacySync({ local, server }: DecidePrivacySyncOptions): "push" | "pull" | "none" {
	if (!local.consent) {
		return server ? "pull" : "none";
	}

	if (!server) {
		return "push";
	}

	const sameVersion = local.consent.consentVersion === server.consentVersion;
	const sameChoices =
		local.choices.anonymousMetrics === server.choices.anonymousMetrics &&
		local.choices.improveWithMyData === server.choices.improveWithMyData;

	if (sameVersion && sameChoices) {
		return "none";
	}

	return Date.parse(local.consent.answeredAt) > Date.parse(server.answeredAt) ? "push" : "pull";
}
