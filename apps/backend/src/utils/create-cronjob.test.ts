import { describe, expect, it, spyOn } from "bun:test";

import { createCronjob } from "./create-cronjob";

describe("createCronjob", () => {
	it("is paused under test and keeps its name and pattern", () => {
		const job = createCronjob({ name: "demo", pattern: "0 0 * * *", handler: () => {} });

		expect(job).toMatchObject({ name: "demo", pattern: "0 0 * * *", paused: true });
	});

	it("runs the handler with a logger", async () => {
		const calls: unknown[] = [];
		const job = createCronjob({
			name: "demo",
			pattern: "0 0 * * *",
			handler: ({ log }) => {
				calls.push(typeof log);
			},
		});

		await job.executeForTesting();

		expect(calls).toEqual(["function"]);
	});

	it("doesn't throw when a scheduled run fails", async () => {
		const error = spyOn(console, "error").mockImplementation(() => {});
		const job = createCronjob({
			name: "failing",
			pattern: "0 0 * * *",
			handler: () => {
				throw new Error("boom");
			},
		});

		await expect(job.run()).resolves.toBeUndefined();
		expect(error).toHaveBeenCalled();

		error.mockRestore();
	});
});
