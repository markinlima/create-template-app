import { expect } from "bun:test";

import { eq, sql } from "drizzle-orm";

import { db } from "@backend/db";
import { users } from "@backend/db/schema";

import { app } from "@/app";
import { clearPublishedLegalDocuments } from "@/services/legal/get-published-legal-documents";

// The e-mail code is fixed to 123456 under NODE_ENV=test (see lib/auth.ts), so the flow runs without an inbox.
const CODE = "123456";
export const PASSWORD = "Senha-forte-123";
const ORIGIN = "http://localhost:5173";

// biome-ignore lint/suspicious/noExplicitAny: a response body is a loose JSON document; the assertions check its shape
export type Body = any;

export async function readBody(response: Response): Promise<Body> {
	return (await response.json()) as Body;
}

export function call(method: string, path: string, body?: unknown, cookie?: string) {
	return app.handle(
		new Request(`http://localhost${path}`, {
			method,
			headers: { "content-type": "application/json", origin: ORIGIN, ...(cookie ? { cookie } : {}) },
			body: body === undefined ? undefined : JSON.stringify(body),
		}),
	);
}

export interface CreateUserOptions {
	role?: string;
	/** The versions to accept at sign-up; needed while both legal documents are published. */
	legal?: { termsDocumentId: string; privacyDocumentId: string };
}

let counter = 0;

/** A verified account, signed in. Every call makes a new one, so a suite doesn't depend on the order it runs in. */
export async function createUser({ role = "user", legal }: CreateUserOptions = {}) {
	counter += 1;
	const stamp = `${Date.now().toString(36)}${counter}`;
	const email = `e2e.${stamp}@example.test`;
	const username = `e2e_${stamp}`.slice(0, 30);

	const created = await call("POST", "/auth/sign-up", { name: "Ana Teste", username, email, password: PASSWORD, legal });
	expect(created.status).toBe(201);

	expect((await call("POST", "/auth/request-email-verification", { email })).status).toBe(204);
	expect((await call("POST", "/auth/verify-email", { email, otp: CODE })).status).toBe(204);

	if (role !== "user") {
		await db.update(users).set({ role }).where(eq(users.email, email));
	}

	const signedIn = await call("POST", "/auth/sign-in", { emailOrUsername: email, password: PASSWORD });
	expect(signedIn.status).toBe(200);

	const { user } = await readBody(signedIn);

	return { id: user.id as string, email, username, cookie: cookieFrom(signedIn) };
}

/** The `cookie` header to send back, taken from the `set-cookie` of a response. */
export function cookieFrom(response: Response) {
	return response.headers
		.getSetCookie()
		.map((entry) => entry.split(";")[0])
		.join("; ");
}

/**
 * Empties the legal tables and the cache of the published versions, so a suite starts and ends with no published document.
 * TRUNCATE doesn't fire the row-level triggers that protect the acceptances, which is why only a test can do this.
 */
export async function resetLegalDocuments() {
	await db.execute(sql`truncate table legal_acceptances, legal_documents`);

	await clearPublishedLegalDocuments();
}

/** Awaits a Drizzle query, which is a thenable and not a Promise, so `expect(...).rejects` can read its failure. */
export async function execute(query: PromiseLike<unknown>) {
	return await query;
}
