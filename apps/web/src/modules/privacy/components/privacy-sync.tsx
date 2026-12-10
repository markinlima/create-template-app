import { usePrivacySync } from "@/modules/privacy/hooks/use-privacy-sync";

/** Draws nothing: keeps the answer about the data in step with the server while the user is signed in. Sits once, in the private area. */
export function PrivacySync() {
	usePrivacySync();

	return null;
}
