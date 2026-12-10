import { describe, expect, it } from "bun:test";

import { PRIVACY_CONSENT_VERSION } from "@/modules/privacy/constants/privacy-consent-version";

import { hasAnsweredPrivacyConsent } from "./has-answered-privacy-consent";

const answeredAt = "2030-01-01T00:00:00.000Z";
const source = "banner" as const;

describe("hasAnsweredPrivacyConsent", () => {
	it("is false until the user answers", () => {
		expect(hasAnsweredPrivacyConsent(null)).toBe(false);
	});

	it("is true for an answer under the current version", () => {
		expect(hasAnsweredPrivacyConsent({ answeredAt, source, consentVersion: PRIVACY_CONSENT_VERSION })).toBe(true);
	});

	it("is false for an answer under an older version, so everybody is asked again", () => {
		expect(hasAnsweredPrivacyConsent({ answeredAt, source, consentVersion: PRIVACY_CONSENT_VERSION - 1 })).toBe(false);
	});
});
