import { styleText } from "node:util";

import { cron } from "@elysia/cron";

import { runMigrations } from "@backend/db/migrator";

import { app } from "./app";
import { cronJobs } from "./cron/jobs";
import { env } from "./env";
import { checkRedis } from "./lib/check-redis";
import { checkEmail } from "./lib/email/check-email";

if (env.RUN_MIGRATIONS) {
	try {
		await runMigrations();
	} catch (error) {
		console.error(styleText("red", "Failed to run migrations:"), error);
		throw error;
	}
}

await Promise.all([checkRedis(), checkEmail()]);

// NOTE: registered here and not in `app.ts`, so the tests that build the app never load the scheduler
for (const job of cronJobs) {
	app.use(cron(job));
}

app.listen({ port: env.PORT, hostname: "0.0.0.0" }, ({ url }) => {
	console.log(styleText("green", `🚀 HTTP server running at ${url}`));

	if (env.NODE_ENV !== "production") {
		console.log(styleText("green", `📚 Docs available at ${new URL("/docs", url).toString()}`));
	}
});
