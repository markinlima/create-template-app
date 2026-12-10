import { describe, expect, it } from "bun:test";

import { toIsoFromLocalInput } from "./to-iso-from-local-input";
import { toLocalInputValue } from "./to-local-input-value";

describe("toIsoFromLocalInput", () => {
	it("is undefined for an empty or invalid value", () => {
		expect(toIsoFromLocalInput("")).toBeUndefined();
		expect(toIsoFromLocalInput("not a date")).toBeUndefined();
	});

	it("gives an ISO date for a local value", () => {
		expect(toIsoFromLocalInput("2030-01-31T14:30")).toBe(new Date(2030, 0, 31, 14, 30).toISOString());
	});

	it("round-trips with the value of the input, to the minute", () => {
		const date = new Date(2030, 5, 10, 8, 5);

		expect(toIsoFromLocalInput(toLocalInputValue(date))).toBe(date.toISOString());
	});
});

describe("toLocalInputValue", () => {
	it("moves the date by the offset in hours", () => {
		const date = new Date(2030, 0, 31, 14, 30);

		expect(toLocalInputValue(date, 24)).toBe("2030-02-01T14:30");
	});
});
