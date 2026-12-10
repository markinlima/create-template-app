import { defineHookOptions } from "../types";
import { markEmailVerified } from "./utils/mark-email-verified";
import { setSessionData } from "./utils/set-session-data";
import { setSessionLegal } from "./utils/set-session-legal";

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
});
