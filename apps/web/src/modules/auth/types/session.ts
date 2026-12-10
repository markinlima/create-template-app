import type { LegalStatusModel, PrivacyConsentModel, UserModel } from "@shared/routes/models";

export interface Session {
	user: UserModel;
	/** What the user still has to accept of the terms of use and the privacy policy. */
	legal: LegalStatusModel;
	/** The latest answer of the user about their data that the server has, or `null`. */
	privacy: PrivacyConsentModel | null;
}
