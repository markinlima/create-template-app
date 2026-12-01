import type { QueryClient } from "@tanstack/react-query";

import type { GetSession200 } from "@/gen/api/models/GetSession";

import { SESSION_QUERY_KEY } from "./set-session-data";

export interface MarkEmailVerifiedOptions {
	queryClient: QueryClient;
	/** The e-mail that was just verified. */
	email: string;
}

/** Marks the e-mail of the cached session as verified, when the session belongs to that e-mail. */
export function markEmailVerified({ queryClient, email }: MarkEmailVerifiedOptions) {
	queryClient.setQueryData<GetSession200 | undefined>(SESSION_QUERY_KEY, (cached) => {
		if (!cached?.session || cached.session.user.email !== email) {
			return cached;
		}

		return { session: { ...cached.session, user: { ...cached.session.user, emailVerified: true } } };
	});
}
