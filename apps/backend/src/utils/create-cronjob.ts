import { performance } from "node:perf_hooks";
import { styleText } from "node:util";

import { env } from "@/env";
import { Sentry } from "@/lib/sentry";

export interface CronjobHandlerOptions {
	/** Prints a line labelled with the name of the job. */
	log: (...args: unknown[]) => void;
}

/** A color for the label of a job in the terminal. */
export type CronjobColor = Extract<Parameters<typeof styleText>[0], string>;

export interface CreateCronjobOptions<Name extends string> {
	name: Name;
	/** A cron expression, e.g. `0 0 * * *` for every day at midnight. */
	pattern: string;
	/** The color of the label in the terminal. @defaultValue "white" */
	color?: CronjobColor;
	handler: (options: CronjobHandlerOptions) => Promise<void> | void;
}

/** What the `cron` plugin of Elysia takes (its `CronConfig`), plus a way to run the job in a test. */
export interface CreateCronjobResult<Name extends string> {
	name: Name;
	pattern: string;
	paused: boolean;
	run: () => Promise<void>;
	/** Runs the handler once, without the schedule. Only in the test environment. */
	executeForTesting: () => Promise<void>;
}

/**
 * A scheduled job for the `cron` plugin of Elysia. A failure is logged and sent to Sentry, never thrown, so one bad run doesn't stop the schedule.
 * In the test environment the job is paused and only `executeForTesting` runs it.
 *
 * @example
 * app.use(cron(createCronjob({ name: "clean", pattern: "0 0 * * *", handler: async ({ log }) => log("done") })));
 */
export function createCronjob<Name extends string>({
	name,
	pattern,
	color = "white",
	handler,
}: CreateCronjobOptions<Name>): CreateCronjobResult<Name> {
	function log(...args: unknown[]) {
		console.log(styleText("bold", styleText(color, `${name} |`)), ...args);
	}

	const paused = env.NODE_ENV === "test";

	if (!paused) {
		console.log("⏰", styleText("bold", styleText(color, name)), `(${pattern}) runs next at ${Bun.cron.parse(pattern)?.toISOString()}`);
	}

	return {
		name,
		pattern,
		paused,
		run: async () => {
			const startedAt = performance.now();

			log("running");

			try {
				await handler({ log });
				log(`finished after ${Math.round(performance.now() - startedAt)}ms`);
			} catch (error) {
				console.error(`Cronjob "${name}" failed:`, error);
				Sentry.withScope((scope) => {
					scope.setTag("cronjob", name);
					Sentry.captureException(error);
				});
			}
		},
		executeForTesting: async () => {
			if (env.NODE_ENV !== "test") {
				throw new Error(`The cronjob "${name}" can only be run for testing in the test environment.`);
			}

			await handler({ log: () => {} });
		},
	};
}
