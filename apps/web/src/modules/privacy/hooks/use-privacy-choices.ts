import { useShallow } from "zustand/react/shallow";

import { usePrivacyStore } from "@/modules/privacy/stores/privacy-store";

/** The choices of the visitor, the answer about them, and the way to change the choices. */
export function usePrivacyChoices() {
	return usePrivacyStore(useShallow((state) => ({ choices: state.choices, consent: state.consent, setChoices: state.setChoices })));
}
