import type { QueryClient } from "@tanstack/react-query";

import type { GetSession200 } from "@/gen/api/models/GetSession";

/**
 * The key of the generated `useGetSession` query. It is written here, and not imported, because a generated hook imports the custom
 * options: importing it back makes an import cycle. `set-session-data.test.ts` checks that it matches the generated one.
 */
export const SESSION_QUERY_KEY = ["User", { operationId: "get-session", paginationType: "none", dataShape: "dto" }] as const;

export interface SetSessionDataOptions {
	queryClient: QueryClient;
	/** The session the API answered, or `null` once the user signed out. */
	session: GetSession200["session"];
}

/** Writes the session into the cache, so the guards and the header read it without asking the API again. */
export function setSessionData({ queryClient, session }: SetSessionDataOptions) {
	queryClient.setQueryData(SESSION_QUERY_KEY, { session });
}
