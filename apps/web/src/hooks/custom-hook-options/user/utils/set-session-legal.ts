import type { QueryClient } from "@tanstack/react-query";

import type { GetSession200 } from "@/gen/api/models/GetSession";

import { SESSION_QUERY_KEY } from "./set-session-data";

export interface SetSessionLegalOptions {
	queryClient: QueryClient;
	/** The legal status the API answered after the user accepted. */
	legal: NonNullable<GetSession200["session"]>["legal"];
}

/** Writes the legal status into the cached session, so the prompt closes and the guard lets the user in without asking the API again. */
export function setSessionLegal({ queryClient, legal }: SetSessionLegalOptions) {
	queryClient.setQueryData<GetSession200 | undefined>(SESSION_QUERY_KEY, (cached) => {
		if (!cached?.session) {
			return cached;
		}

		return { session: { ...cached.session, legal } };
	});
}
