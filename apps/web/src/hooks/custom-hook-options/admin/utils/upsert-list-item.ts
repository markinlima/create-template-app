import type { QueryClient } from "@tanstack/react-query";

import { isListQuery } from "./is-list-query";

export interface UpsertListItemOptions<TItem extends { id: string }> {
	queryClient: QueryClient;
	/** The cache entity of the list (`x-cache-entity`). */
	entity: string;
	/** The operation of the list query. */
	operationId: string;
	/** What the API answered: it replaces the item with the same id, or goes first when the list doesn't have it. */
	item: TItem;
}

/** Puts an item the API answered into the cached lists of `{ items }`, so the page shows it without asking for the list again. */
export function upsertListItem<TItem extends { id: string }>({ queryClient, entity, operationId, item }: UpsertListItemOptions<TItem>) {
	queryClient.setQueriesData<{ items: TItem[] }>({ predicate: ({ queryKey }) => isListQuery(queryKey, entity, operationId) }, (cached) => {
		if (!cached || !Array.isArray(cached.items)) {
			return cached;
		}

		const exists = cached.items.some(({ id }) => id === item.id);

		return {
			...cached,
			items: exists ? cached.items.map((current) => (current.id === item.id ? item : current)) : [item, ...cached.items],
		};
	});
}
