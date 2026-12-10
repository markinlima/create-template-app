import { beforeEach, describe, expect, it } from "bun:test";

import { PRIVACY_CONSENT_VERSION } from "@/modules/privacy/constants/privacy-consent-version";

import { DEFAULT_PRIVACY_CHOICES, usePrivacyStore } from "./privacy-store";

describe("usePrivacyStore", () => {
	beforeEach(() => {
		usePrivacyStore.setState({ choices: DEFAULT_PRIVACY_CHOICES, consent: null });
	});

	it("starts with nothing allowed and no answer", () => {
		expect(usePrivacyStore.getState()).toMatchObject({ choices: DEFAULT_PRIVACY_CHOICES, consent: null });
	});

	it("saves the choices and marks the question as answered under the current version", () => {
		usePrivacyStore.getState().answerConsent({ anonymousMetrics: true, improveWithMyData: false });

		const { choices, consent } = usePrivacyStore.getState();

		expect(choices).toEqual({ anonymousMetrics: true, improveWithMyData: false });
		expect(consent?.consentVersion).toBe(PRIVACY_CONSENT_VERSION);
		expect(Number.isNaN(Date.parse(consent?.answeredAt ?? ""))).toBe(false);
	});

	it("records the source of the answer: the card or the settings", () => {
		usePrivacyStore.getState().answerConsent({ anonymousMetrics: true, improveWithMyData: true });

		expect(usePrivacyStore.getState().consent?.source).toBe("banner");

		usePrivacyStore.getState().setChoices({ improveWithMyData: false });

		expect(usePrivacyStore.getState().choices).toEqual({ anonymousMetrics: true, improveWithMyData: false });
		expect(usePrivacyStore.getState().consent?.source).toBe("settings");
	});

	it("takes the answer of the server as it came", () => {
		const answeredAt = "2030-01-01T00:00:00.000Z";

		usePrivacyStore.getState().applyServerConsent({
			consentVersion: 1,
			choices: { anonymousMetrics: false, improveWithMyData: true },
			source: "banner",
			answeredAt,
		});

		expect(usePrivacyStore.getState()).toMatchObject({
			choices: { anonymousMetrics: false, improveWithMyData: true },
			consent: { answeredAt, consentVersion: 1, source: "banner" },
		});
	});

	it("forgets the answer and the choices of this browser", () => {
		usePrivacyStore.getState().answerConsent({ anonymousMetrics: true, improveWithMyData: true });

		usePrivacyStore.getState().forget();

		expect(usePrivacyStore.getState()).toMatchObject({ choices: DEFAULT_PRIVACY_CHOICES, consent: null });
	});
});
