import { describe, expect, it } from "bun:test";

import type { PrivacyConsentModel } from "@shared/routes/models";

import type { PrivacyConsent } from "@/modules/privacy/types/privacy-consent";

import { decidePrivacySync } from "./decide-privacy-sync";

const none = { anonymousMetrics: false, improveWithMyData: false };
const all = { anonymousMetrics: true, improveWithMyData: true };

function local(choices = all, answeredAt = "2030-01-02T00:00:00.000Z", consentVersion = 1): DecideLocal {
	const consent: PrivacyConsent = { answeredAt, consentVersion, source: "banner" };

	return { choices, consent };
}

type DecideLocal = { choices: typeof all; consent: PrivacyConsent | null };

function server(choices = all, answeredAt = "2030-01-01T00:00:00.000Z", consentVersion = 1): PrivacyConsentModel {
	return { choices, answeredAt, consentVersion, source: "banner" };
}

describe("decidePrivacySync", () => {
	it("does nothing when neither side has an answer", () => {
		expect(decidePrivacySync({ local: { choices: none, consent: null }, server: null })).toBe("none");
	});

	it("sends the answer of this browser when the server has none", () => {
		expect(decidePrivacySync({ local: local(), server: null })).toBe("push");
	});

	it("takes the answer of the server when this browser has none, so a new device doesn't ask again", () => {
		expect(decidePrivacySync({ local: { choices: none, consent: null }, server: server() })).toBe("pull");
	});

	it("does nothing when both have the same version and choices, whichever is newer", () => {
		expect(decidePrivacySync({ local: local(all, "2030-01-02T00:00:00.000Z"), server: server(all, "2030-01-05T00:00:00.000Z") })).toBe(
			"none",
		);
	});

	it("sends this browser's answer when it is the more recent one", () => {
		expect(decidePrivacySync({ local: local(none, "2030-01-03T00:00:00.000Z"), server: server(all, "2030-01-01T00:00:00.000Z") })).toBe(
			"push",
		);
	});

	it("takes the server's answer when it is the more recent one", () => {
		expect(decidePrivacySync({ local: local(none, "2030-01-01T00:00:00.000Z"), server: server(all, "2030-01-03T00:00:00.000Z") })).toBe(
			"pull",
		);
	});

	it("treats a different version of the question as a different answer", () => {
		expect(
			decidePrivacySync({ local: local(all, "2030-01-03T00:00:00.000Z", 2), server: server(all, "2030-01-01T00:00:00.000Z", 1) }),
		).toBe("push");
	});
});
