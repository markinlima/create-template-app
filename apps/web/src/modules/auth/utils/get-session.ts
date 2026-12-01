import type { QueryClient } from "@tanstack/react-query";

import { getSessionQueryOptions } from "@/gen/api/hooks/useGetSession";
import type { Session } from "@/modules/auth/types/session";

/**
 * The session of the current user, or `null` when nobody is signed in. It asks the API once and then reads the cache, which
 * the sign-in and the sign-out keep up to date (see `hooks/custom-hook-options/user`).
 *
 * @param queryClient - The client of the router context.
 */
export async function getSession(queryClient: QueryClient): Promise<Session | null> {
	const { session } = await queryClient.query({ ...getSessionQueryOptions(), staleTime: "static" });

	return session ? { user: session.user } : null;
}
