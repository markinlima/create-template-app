import { useGetSession } from "@/gen/api/hooks/useGetSession";
import { SESSION_STALE_TIME_IN_MS } from "@/modules/auth/constants/session-stale-time";

/** The latest answer about the data that the API has for the signed-in user, or `null`; `undefined` while the session loads. */
export function useServerPrivacy() {
	const { data } = useGetSession({
		query: { staleTime: SESSION_STALE_TIME_IN_MS, select: (response) => response.session?.privacy ?? null },
	});

	return data;
}
