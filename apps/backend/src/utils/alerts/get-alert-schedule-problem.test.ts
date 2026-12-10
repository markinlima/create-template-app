import { describe, expect, it } from "bun:test";

import { getAlertScheduleProblem } from "./get-alert-schedule-problem";

const now = new Date("2030-01-10T12:00:00.000Z");
const hour = 60 * 60 * 1000;

describe("getAlertScheduleProblem", () => {
	it("accepts an alert with no start that ends in the future: it starts when it is published", () => {
		expect(getAlertScheduleProblem({ startsAt: null, endsAt: new Date(now.getTime() + hour), now })).toBeNull();
	});

	it("accepts a scheduled alert that starts and ends in the future", () => {
		expect(
			getAlertScheduleProblem({ startsAt: new Date(now.getTime() + hour), endsAt: new Date(now.getTime() + 2 * hour), now }),
		).toBeNull();
	});

	it("accepts an alert that already started and has not ended", () => {
		expect(getAlertScheduleProblem({ startsAt: new Date(now.getTime() - hour), endsAt: new Date(now.getTime() + hour), now })).toBeNull();
	});

	it("refuses an alert that ends before it starts, or at the same moment", () => {
		const startsAt = new Date(now.getTime() + hour);

		expect(getAlertScheduleProblem({ startsAt, endsAt: new Date(startsAt.getTime() - 1), now })).toBe("ends_before_start");
		expect(getAlertScheduleProblem({ startsAt, endsAt: startsAt, now })).toBe("ends_before_start");
	});

	it("refuses an alert that has already ended, so it would never be seen", () => {
		expect(getAlertScheduleProblem({ startsAt: null, endsAt: new Date(now.getTime() - 1), now })).toBe("already_ended");
		expect(getAlertScheduleProblem({ startsAt: new Date(now.getTime() - 2 * hour), endsAt: new Date(now.getTime() - hour), now })).toBe(
			"already_ended",
		);
	});
});
