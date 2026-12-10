import type { InfiniteData, QueryClient } from "@tanstack/react-query";

import type { ManagedAlertModel } from "@shared/routes/models";

import { type AlertFilters, alertMatchesFilters } from "./alert-matches-filters";

export interface PatchAlertListsOptions {
	queryClient: QueryClient;
	/** What the API answered. */
	alert: ManagedAlertModel;
	/** Put it first in the lists it belongs in, when they don't have it (a new draft). @defaultValue false */
	addWhenMissing?: boolean;
}

type AlertPages = InfiniteData<{ items: ManagedAlertModel[]; meta: { nextCursor: string | null } }>;

/**
 * Brings an alert the API answered into every cached list of the managed alerts, each with its own filters: it is replaced where it
 * already is, taken out where it no longer matches the filters (a published draft in the list of drafts), and put first where it is new.
 */
export function patchAlertLists({ queryClient, alert, addWhenMissing = false }: PatchAlertListsOptions) {
	const entries = queryClient.getQueriesData<AlertPages>({ queryKey: ["Alert", { operationId: "list-managed-alerts" }] });

	for (const [queryKey, data] of entries) {
		if (!data || !Array.isArray(data.pages)) {
			continue;
		}

		const filters = (queryKey[1] ?? {}) as AlertFilters;
		const matches = alertMatchesFilters({ alert, filters });
		const exists = data.pages.some((page) => page.items.some(({ id }) => id === alert.id));

		if (!exists && !(addWhenMissing && matches)) {
			continue;
		}

		queryClient.setQueryData<AlertPages>(queryKey, {
			...data,
			pages: data.pages.map((page, index) => ({
				...page,
				items: exists
					? page.items.flatMap((item) => (item.id !== alert.id ? [item] : matches ? [alert] : []))
					: index === 0
						? [alert, ...page.items]
						: page.items,
			})),
		});
	}
}
