/**
 * Whether a query key is the one of a list the generated hooks made: `[entity, { operationId, ... }]`. The entity alone is not enough,
 * because the same entity also holds other lists (the alerts a user sees and the ones a manager keeps have different shapes).
 */
export function isListQuery(queryKey: readonly unknown[], entity: string, operationId: string) {
	const [first, filters] = queryKey;

	return (
		first === entity && typeof filters === "object" && filters !== null && "operationId" in filters && filters.operationId === operationId
	);
}
