import { describe, expect, it } from "bun:test";

import { isSamePrivacyConsent } from "./is-same-privacy-consent";

describe("isSamePrivacyConsent", () => {
	const base = { consentVersion: 1, choices: { anonymousMetrics: true, improveWithMyData: false } };

	it("is true for the same version and the same choices", () => {
		expect(isSamePrivacyConsent(base, { ...base, choices: { ...base.choices } })).toBe(true);
	});

	it("is false when a choice differs", () => {
		expect(isSamePrivacyConsent(base, { ...base, choices: { anonymousMetrics: true, improveWithMyData: true } })).toBe(false);
	});

	it("is false when the version differs", () => {
		expect(isSamePrivacyConsent(base, { ...base, consentVersion: 2 })).toBe(false);
	});

	it("reads a missing option as not allowed", () => {
		expect(isSamePrivacyConsent(base, { consentVersion: 1, choices: { anonymousMetrics: true } })).toBe(true);
		expect(isSamePrivacyConsent(base, { consentVersion: 1, choices: { anonymousMetrics: true, other: true } })).toBe(false);
	});
});
