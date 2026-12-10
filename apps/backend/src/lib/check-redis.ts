import { styleText } from "node:util";

import { redis } from "./redis";

/** Says at startup whether Redis answers. The cache goes on without it, so a failure is an error in the log and never stops the server. */
export async function checkRedis() {
	try {
		await redis.send("PING", []);

		console.log(styleText("green", "🧠 Redis: connected"));
	} catch (error) {
		console.error(styleText("red", "🧠 Redis: could not connect, the cache is off:"), error instanceof Error ? error.message : error);
	}
}
