export interface PrivacyConsentLike {
	consentVersion: number;
	choices: Record<string, boolean>;
}

/** Whether two answers are the same: the same version of the question and the same choices, where an option that is missing counts as "no". */
export function isSamePrivacyConsent(a: PrivacyConsentLike, b: PrivacyConsentLike) {
	if (a.consentVersion !== b.consentVersion) {
		return false;
	}

	const options = new Set([...Object.keys(a.choices), ...Object.keys(b.choices)]);

	return [...options].every((option) => (a.choices[option] ?? false) === (b.choices[option] ?? false));
}
