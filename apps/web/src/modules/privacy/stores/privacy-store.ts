import z from "zod";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { PrivacyConsentModel } from "@shared/routes/models";

import { PRIVACY_CONSENT_VERSION } from "@/modules/privacy/constants/privacy-consent-version";
import type { PrivacyChoices } from "@/modules/privacy/types/privacy-choices";
import type { PrivacyConsent } from "@/modules/privacy/types/privacy-consent";

// ? Opt-in: nothing is tracked until the visitor allows it. FIXME: Placeholder decision, confirm it for each project (and the law of its market).
export const DEFAULT_PRIVACY_CHOICES: PrivacyChoices = {
	anonymousMetrics: false,
	improveWithMyData: false,
};

interface PrivacyState {
	choices: PrivacyChoices;
	/** The answer to the privacy question, or `null` while it wasn't answered. */
	consent: PrivacyConsent | null;
	/** Changes some of the choices, as the switches of the settings page do. It is an answer too: it counts as the question being answered. */
	setChoices: (choices: Partial<PrivacyChoices>) => void;
	/** Saves the choices as the answer to the privacy question, under the current version of it. */
	answerConsent: (choices: PrivacyChoices) => void;
	/** Forgets what this browser knows: the choices go back to the defaults and the question is open again (until the server's answer is taken). */
	forget: () => void;
	/** Takes the answer the server has (from another device), when it is more recent than this one. */
	applyServerConsent: (consent: PrivacyConsentModel) => void;
}

const storedChoices = z.object({
	choices: z.object({ anonymousMetrics: z.boolean(), improveWithMyData: z.boolean() }),
});

function buildConsent(source: PrivacyConsent["source"]): PrivacyConsent {
	return { answeredAt: new Date().toISOString(), consentVersion: PRIVACY_CONSENT_VERSION, source };
}

/** The visitor's choices about tracking, and whether they answered the question, kept in the browser. */
export const usePrivacyStore = create<PrivacyState>()(
	persist(
		(set) => ({
			choices: DEFAULT_PRIVACY_CHOICES,
			consent: null,
			setChoices: (choices) => set((state) => ({ choices: { ...state.choices, ...choices }, consent: buildConsent("settings") })),
			forget: () => set({ choices: DEFAULT_PRIVACY_CHOICES, consent: null }),
			answerConsent: (choices) => set({ choices, consent: buildConsent("banner") }),
			applyServerConsent: ({ choices, answeredAt, consentVersion, source }) =>
				set({ choices, consent: { answeredAt, consentVersion, source } }),
		}),
		{
			name: "privacy-choices",
			version: 1,
			storage: createJSONStorage(() => localStorage),
			partialize: ({ choices, consent }) => ({ choices, consent }),
			// ? Version 0 had only the choices and no answer: keep the choices, and ask the question once.
			migrate: (persisted) => ({ choices: storedChoices.safeParse(persisted).data?.choices ?? DEFAULT_PRIVACY_CHOICES, consent: null }),
		},
	),
);
