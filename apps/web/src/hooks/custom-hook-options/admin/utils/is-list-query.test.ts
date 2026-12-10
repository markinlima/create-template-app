import { describe, expect, it } from "bun:test";

import { isListQuery } from "./is-list-query";

describe("isListQuery", () => {
	it("matches the key of the list of that entity and operation", () => {
		expect(isListQuery(["Alert", { operationId: "list-managed-alerts" }], "Alert", "list-managed-alerts")).toBe(true);
	});

	it("does not match another operation of the same entity", () => {
		expect(isListQuery(["Alert", { operationId: "list-alerts" }], "Alert", "list-managed-alerts")).toBe(false);
	});

	it("does not match another entity, or a key of another shape", () => {
		expect(isListQuery(["Legal", { operationId: "list-managed-alerts" }], "Alert", "list-managed-alerts")).toBe(false);
		expect(isListQuery(["Alert"], "Alert", "list-managed-alerts")).toBe(false);
		expect(isListQuery(["Alert", null], "Alert", "list-managed-alerts")).toBe(false);
	});
});
