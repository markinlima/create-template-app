import { describe, expect, it } from "bun:test";

import { getAlertPhase } from "./get-alert-phase";

const now = new Date("2030-01-10T12:00:00.000Z");
const before = "2030-01-10T10:00:00.000Z";
const after = "2030-01-10T14:00:00.000Z";

describe("getAlertPhase", () => {
	it("is a draft until it is published", () => {
		expect(getAlertPhase({ status: "draft", startsAt: null, endsAt: after }, { now })).toMatchObject({
			isActive: false,
		});
	});

	it("is scheduled when it starts later", () => {
		expect(getAlertPhase({ status: "published", startsAt: after, endsAt: "2030-01-11T00:00:00.000Z" }, { now })).toMatchObject({
			isActive: false,
		});
	});

	it("is on while it started and has not ended", () => {
		expect(getAlertPhase({ status: "published", startsAt: before, endsAt: after }, { now })).toMatchObject({
			isActive: true,
		});
	});

	it("is over once its end passed, whatever its start", () => {
		expect(getAlertPhase({ status: "published", startsAt: before, endsAt: before }, { now })).toMatchObject({
			isActive: false,
		});
	});
});
