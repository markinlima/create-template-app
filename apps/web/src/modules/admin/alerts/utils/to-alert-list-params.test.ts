import { describe, expect, it } from "bun:test";

import { emptyAlertFilters } from "@/modules/admin/alerts/constants/empty-alert-filters";

import { toAlertListParams } from "./to-alert-list-params";

describe("toAlertListParams", () => {
	it("is empty without filters", () => {
		expect(toAlertListParams(emptyAlertFilters)).toEqual({});
	});

	it("keeps only the filters that were chosen, with the search trimmed", () => {
		expect(toAlertListParams({ ...emptyAlertFilters, search: "  manut ", phase: "active", locale: "en" })).toEqual({
			search: "manut",
			phase: "active",
			locale: "en",
		});
	});
});
