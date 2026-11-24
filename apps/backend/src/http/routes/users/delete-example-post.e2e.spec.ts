import { describe, expect, it } from "bun:test";

import { app } from "@/app";

// The e-mail code is fixed to 123456 under NODE_ENV=test (see lib/auth.ts).
const CODE = "123456";
const PASSWORD = "Senha-forte-123";
const ORIGIN = "http://localhost:5173";

let counter = 0;

function call(method: string, path: string, body?: unknown, headers: Record<string, string> = {}) {
	return app.handle(
		new Request(`http://localhost${path}`, {
			method,
			headers: { "content-type": "application/json", origin: ORIGIN, ...headers },
			body: body === undefined ? undefined : JSON.stringify(body),
		}),
	);
}

/** Creates a verified account and signs in; returns its id and the cookie to send back. */
async function signedInUser() {
	counter += 1;
	const stamp = `${Date.now().toString(36)}${counter}`;
	const email = `ex.${stamp}@example.test`;
	const username = `ex_${stamp}`.slice(0, 30);

	expect((await call("POST", "/auth/sign-up", { name: "Ana Teste", username, email, password: PASSWORD })).status).toBe(201);
	expect((await call("POST", "/auth/request-email-verification", { email })).status).toBe(204);
	expect((await call("POST", "/auth/verify-email", { email, otp: CODE })).status).toBe(204);

	const signedIn = await call("POST", "/auth/sign-in", { emailOrUsername: email, password: PASSWORD });
	const { user } = (await signedIn.json()) as { user: { id: string } };
	const cookie = signedIn.headers
		.getSetCookie()
		.map((entry) => entry.split(";")[0])
		.join("; ");

	return { id: user.id, cookie };
}

// EXAMPLE: covers the example route; remove it together with the route
describe("DELETE /users/example-posts/:authorId", () => {
	it("answers 401 without a session", async () => {
		const response = await call("DELETE", "/users/example-posts/someone");

		expect(response.status).toBe(401);
	});

	it("lets a user delete a post they authored", async () => {
		const { id, cookie } = await signedInUser();

		const response = await call("DELETE", `/users/example-posts/${id}`, undefined, { cookie });

		expect(response.status).toBe(204);
	});

	it("answers 403 for a post of another author", async () => {
		const { cookie } = await signedInUser();

		const response = await call("DELETE", "/users/example-posts/someone-else", undefined, { cookie });

		expect(response.status).toBe(403);
	});
});
