import { defineHookOptions } from "../types";
import { markEmailVerified } from "./utils/mark-email-verified";
import { setSessionData } from "./utils/set-session-data";
import { setSessionLegal } from "./utils/set-session-legal";
import { setSessionPrivacy } from "./utils/set-session-privacy";

export const userHookOptions = defineHookOptions({
	useSignIn: ({ queryClient }) => ({
		onSuccess: (data) => setSessionData({ queryClient, session: data }),
	}),
	useVerifyEmail: ({ queryClient }) => ({
		onSuccess: (_data, { data }) => markEmailVerified({ queryClient, email: data.email }),
	}),
	useSignOut: ({ queryClient }) => ({
		onSettled: () => setSessionData({ queryClient, session: null }),
	}),
	useAcceptLegalDocuments: ({ queryClient }) => ({
		onSuccess: ({ legal }) => setSessionLegal({ queryClient, legal }),
	}),
	useSavePrivacyConsent: ({ queryClient }) => ({
		onSuccess: ({ consent }) => setSessionPrivacy({ queryClient, privacy: consent }),
	}),
	// ? Only on success: a wrong code must not end the session of a user who is still signed in. The API ends every session when it marks the account.
	useDeleteAccount: ({ queryClient }) => ({
		onSuccess: () => setSessionData({ queryClient, session: null }),
	}),
});
