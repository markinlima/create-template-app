import { describe, expect, it } from "bun:test";

import { toAlertBody } from "./to-alert-body";

const values = {
	locale: "en" as const,
	importance: "high" as const,
	variant: "warning" as const,
	title: "Maintenance",
	body: "We will be offline.",
	startsAt: "2030-01-31T14:30",
	endsAt: "2030-01-31T16:00",
};

describe("toAlertBody", () => {
	it("builds a markdown content and turns the dates into ISO", () => {
		expect(toAlertBody(values)).toEqual({
			locale: "en",
			content: { type: "markdown", importance: "high", variant: "warning", title: "Maintenance", body: "We will be offline." },
			startsAt: new Date(2030, 0, 31, 14, 30).toISOString(),
			endsAt: new Date(2030, 0, 31, 16, 0).toISOString(),
		});
	});

	it("leaves the start out when it is empty, so the alert starts when published", () => {
		expect(toAlertBody({ ...values, startsAt: "" }).startsAt).toBeUndefined();
	});
});
