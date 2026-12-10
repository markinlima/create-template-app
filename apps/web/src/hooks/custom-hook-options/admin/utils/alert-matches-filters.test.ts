import { describe, expect, it } from "bun:test";

import type { ManagedAlertModel } from "@shared/routes/models";

import { alertMatchesFilters } from "./alert-matches-filters";

const alert = {
	id: "a",
	locale: "en",
	status: "draft",
	startsAt: null,
	endsAt: "2030-01-02T00:00:00.000Z",
	content: { type: "markdown", importance: "high", title: "Maintenance tonight", body: "x" },
} as ManagedAlertModel;

describe("alertMatchesFilters", () => {
	it("matches when there are no filters", () => {
		expect(alertMatchesFilters({ alert, filters: {} })).toBe(true);
	});

	it("checks each filter, with the type defaulting to info and the search ignoring case", () => {
		expect(
			alertMatchesFilters({ alert, filters: { phase: "draft", locale: "en", importance: "high", variant: "info", search: "TONIGHT" } }),
		).toBe(true);
		expect(alertMatchesFilters({ alert, filters: { phase: "active" } })).toBe(false);
		expect(alertMatchesFilters({ alert, filters: { locale: "pt-BR" } })).toBe(false);
		expect(alertMatchesFilters({ alert, filters: { importance: "low" } })).toBe(false);
		expect(alertMatchesFilters({ alert, filters: { variant: "warning" } })).toBe(false);
		expect(alertMatchesFilters({ alert, filters: { search: "other" } })).toBe(false);
	});
});
