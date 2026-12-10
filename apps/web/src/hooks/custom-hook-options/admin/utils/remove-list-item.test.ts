import { describe, expect, it } from "bun:test";

import { QueryClient } from "@tanstack/react-query";

import { removeListItem } from "./remove-list-item";

describe("removeListItem", () => {
	it("takes the item out of the list of that operation only", () => {
		const queryClient = new QueryClient();
		const key = ["Legal", { operationId: "list-legal-documents" }] as const;
		const otherKey = ["Legal", { operationId: "get-legal-document" }] as const;
		queryClient.setQueryData(key, { items: [{ id: "a" }, { id: "b" }] });
		queryClient.setQueryData(otherKey, { items: [{ id: "a" }] });

		removeListItem({ queryClient, entity: "Legal", operationId: "list-legal-documents", id: "a" });

		expect(queryClient.getQueryData(key)).toEqual({ items: [{ id: "b" }] });
		expect(queryClient.getQueryData(otherKey)).toEqual({ items: [{ id: "a" }] });
	});
});
