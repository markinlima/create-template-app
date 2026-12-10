import type { QueryClient } from "@tanstack/react-query";

import { getSessionQueryOptions } from "@/gen/api/hooks/useGetSession";
import { SESSION_STALE_TIME_IN_MS } from "@/modules/auth/constants/session-stale-time";
import type { Session } from "@/modules/auth/types/session";

/**
 * The session of the current user, or `null` when nobody is signed in. It reads the cache, which the sign-in, the sign-out and the
 * acceptance of the legal documents keep up to date (see `hooks/custom-hook-options/user`), and asks the API again once it is older than
 * `SESSION_STALE_TIME_IN_MS`.
 *
 * @param queryClient - The client of the router context.
 */
export async function getSession(queryClient: QueryClient): Promise<Session | null> {
	const { session } = await queryClient.query({ ...getSessionQueryOptions(), staleTime: SESSION_STALE_TIME_IN_MS });

	return session ? { user: session.user, legal: session.legal, privacy: session.privacy } : null;
}
