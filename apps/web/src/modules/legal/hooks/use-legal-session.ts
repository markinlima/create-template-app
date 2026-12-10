import { useGetSession } from "@/gen/api/hooks/useGetSession";
import { SESSION_STALE_TIME_IN_MS } from "@/modules/auth/constants/session-stale-time";

/** What the signed-in user still has to accept, read from the cached session, or `null` without a session. Reactive: it changes when the user accepts. */
export function useLegalSession() {
	const { data } = useGetSession({
		query: { staleTime: SESSION_STALE_TIME_IN_MS, select: (response) => response.session?.legal ?? null },
	});

	return data ?? null;
}
