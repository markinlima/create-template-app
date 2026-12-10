import type { LegalStatusModel, UserModel } from "@shared/routes/models";

export interface Session {
	user: UserModel;
	/** What the user still has to accept of the terms of use and the privacy policy. */
	legal: LegalStatusModel;
}
