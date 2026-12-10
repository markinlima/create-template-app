import { describe, expect, it } from "bun:test";

import Elysia from "elysia";

import { env } from "@/env";

import { corsPlugin } from "./cors-plugin";

const origin = [env.CORS_ORIGIN].flat()[0] ?? "";

const app = new Elysia().use(corsPlugin()).get("/ping", () => "pong");

async function preflight(headers: string) {
	return app.handle(
		new Request("http://localhost/ping", {
			method: "OPTIONS",
			headers: { origin, "access-control-request-method": "GET", "access-control-request-headers": headers },
		}),
	);
}

describe("corsPlugin", () => {
	it("allows the headers the web client sends on every request", async () => {
		const response = await preflight("content-type,x-app-version,x-device-platform,x-platform-version,x-api-version");
		const allowed = response.headers.get("access-control-allow-headers")?.toLowerCase() ?? "";

		for (const header of ["content-type", "x-app-version", "x-device-platform", "x-platform-version", "x-api-version"]) {
			expect(allowed).toContain(header);
		}
	});

	it("allows credentials from the configured origin", async () => {
		const response = await preflight("content-type");

		expect(response.headers.get("access-control-allow-credentials")).toBe("true");
		expect(response.headers.get("access-control-allow-origin")).toBe(origin);
	});
});
