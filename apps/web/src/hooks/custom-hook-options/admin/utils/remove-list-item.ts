import type { QueryClient } from "@tanstack/react-query";

import { isListQuery } from "./is-list-query";

export interface RemoveListItemOptions {
	queryClient: QueryClient;
	/** The cache entity of the list (`x-cache-entity`). */
	entity: string;
	/** The operation of the list query. */
	operationId: string;
	/** The id of the item the API deleted. */
	id: string;
}

/** Takes a deleted item out of the cached lists of `{ items }`. */
export function removeListItem({ queryClient, entity, operationId, id }: RemoveListItemOptions) {
	queryClient.setQueriesData<{ items: { id: string }[] }>(
		{ predicate: ({ queryKey }) => isListQuery(queryKey, entity, operationId) },
		(cached) => (cached && Array.isArray(cached.items) ? { ...cached, items: cached.items.filter((item) => item.id !== id) } : cached),
	);
}
