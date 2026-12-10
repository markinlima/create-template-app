import { describe, expect, it } from "bun:test";

import { resolveEffectiveDate } from "./resolve-effective-date";

const DAY = 24 * 60 * 60 * 1000;
const now = new Date("2026-06-15T12:00:00.000Z");

describe("resolveEffectiveDate", () => {
	it("takes effect now for the first version of a kind", () => {
		expect(resolveEffectiveDate({ now, hasPreviousVersion: false, noticeDays: 15 })).toEqual(now);
	});

	it("gives the notice period to a later version", () => {
		expect(resolveEffectiveDate({ now, hasPreviousVersion: true, noticeDays: 15 })).toEqual(new Date(now.getTime() + 15 * DAY));
	});

	it("keeps a date the manager chose", () => {
		const chosen = new Date(now.getTime() + 40 * DAY);

		expect(resolveEffectiveDate({ now, hasPreviousVersion: true, noticeDays: 15, requested: chosen })).toEqual(chosen);
	});

	it("moves a date in the past to now", () => {
		const past = new Date(now.getTime() - 3 * DAY);

		expect(resolveEffectiveDate({ now, hasPreviousVersion: true, noticeDays: 15, requested: past })).toEqual(now);
	});
});
