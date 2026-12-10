import type { QueryClient } from "@tanstack/react-query";

import type { GetSession200 } from "@/gen/api/models/GetSession";

import { SESSION_QUERY_KEY } from "./set-session-data";

export interface SetSessionPrivacyOptions {
	queryClient: QueryClient;
	/** The answer the API saved, or answered for the user. */
	privacy: NonNullable<GetSession200["session"]>["privacy"];
}

/** Writes the latest privacy answer into the cached session, so the sync sees what the server has without asking the API again. */
export function setSessionPrivacy({ queryClient, privacy }: SetSessionPrivacyOptions) {
	queryClient.setQueryData<GetSession200 | undefined>(SESSION_QUERY_KEY, (cached) => {
		if (!cached?.session) {
			return cached;
		}

		return { session: { ...cached.session, privacy } };
	});
}
