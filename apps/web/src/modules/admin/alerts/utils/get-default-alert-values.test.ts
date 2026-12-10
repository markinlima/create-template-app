import { describe, expect, it } from "bun:test";

import { getDefaultAlertValues } from "./get-default-alert-values";

describe("getDefaultAlertValues", () => {
	it("starts when published and ends one day from now", () => {
		const values = getDefaultAlertValues(new Date(2030, 0, 31, 14, 30));

		expect(values.startsAt).toBe("");
		expect(values.endsAt).toBe("2030-02-01T14:30");
	});
});
