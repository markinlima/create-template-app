import { useMemo } from "react";

import type { AlertItem } from "@web/alert";

import { useListAlerts } from "@/gen/api/hooks/useListAlerts";
import { ALERTS_STALE_TIME_IN_MS } from "@/modules/alerts/constants/alerts-stale-time";

/**
 * The alerts the API says are being shown, as the items `AlertCenter` takes. It is `undefined` while the first answer loads: the
 * dialog must be mounted only with the whole list, or the alerts seen before would be forgotten.
 */
export function useAlertItems() {
	const { data } = useListAlerts({ query: { staleTime: ALERTS_STALE_TIME_IN_MS, select: ({ items }) => items } });

	return useMemo<AlertItem[] | undefined>(() => data?.map(({ id, content, endsAt }) => ({ id, content, endsAt })), [data]);
}
