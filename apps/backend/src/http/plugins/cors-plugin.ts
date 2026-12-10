import cors from "@elysiajs/cors";

import { env } from "@/env";

export function corsPlugin() {
	return cors({
		origin: env.CORS_ORIGIN,
		methods: ["GET", "POST", "OPTIONS", "PUT", "DELETE", "PATCH"],
		credentials: true,
		// NOTE: the x-* headers are the ones the web client sends on every request (see its axios setup); a preflight without them fails
		allowedHeaders: ["content-type", "authorization", "x-app-version", "x-device-platform", "x-platform-version", "x-api-version"],
	});
}
