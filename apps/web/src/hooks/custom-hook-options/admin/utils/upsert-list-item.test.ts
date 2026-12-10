import { describe, expect, it } from "bun:test";

import { QueryClient } from "@tanstack/react-query";

import { upsertListItem } from "./upsert-list-item";

const key = ["Alert", { operationId: "list-managed-alerts" }] as const;
const otherKey = ["Alert", { operationId: "list-alerts" }] as const;

function setup() {
	const queryClient = new QueryClient();
	queryClient.setQueryData(key, { items: [{ id: "a", title: "A" }] });
	queryClient.setQueryData(otherKey, { items: [{ id: "a", title: "public" }] });

	return queryClient;
}

describe("upsertListItem", () => {
	it("replaces the item with the same id", () => {
		const queryClient = setup();

		upsertListItem({ queryClient, entity: "Alert", operationId: "list-managed-alerts", item: { id: "a", title: "A2" } });

		expect(queryClient.getQueryData(key)).toEqual({ items: [{ id: "a", title: "A2" }] });
	});

	it("puts a new item first", () => {
		const queryClient = setup();

		upsertListItem({ queryClient, entity: "Alert", operationId: "list-managed-alerts", item: { id: "b", title: "B" } });

		expect(queryClient.getQueryData<{ items: { id: string }[] }>(key)?.items.map(({ id }) => id)).toEqual(["b", "a"]);
	});

	it("leaves the lists of other operations alone", () => {
		const queryClient = setup();

		upsertListItem({ queryClient, entity: "Alert", operationId: "list-managed-alerts", item: { id: "b", title: "B" } });

		expect(queryClient.getQueryData(otherKey)).toEqual({ items: [{ id: "a", title: "public" }] });
	});

	it("does nothing when the list was never loaded", () => {
		const queryClient = new QueryClient();

		upsertListItem({ queryClient, entity: "Alert", operationId: "list-managed-alerts", item: { id: "b", title: "B" } });

		expect(queryClient.getQueryData(key)).toBeUndefined();
	});
});
