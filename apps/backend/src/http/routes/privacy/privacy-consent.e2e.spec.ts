import { describe, expect, it } from "bun:test";

import { eq, sql } from "drizzle-orm";

import { db } from "@backend/db";
import { privacyConsents } from "@backend/db/schema";

import { call, createUser, execute, readBody } from "@/test/e2e";

const answer = { consentVersion: 1, choices: { anonymousMetrics: true, improveWithMyData: false }, source: "banner" };

async function privacyOf(user: { cookie: string }) {
	return (await readBody(await call("GET", "/auth/session", undefined, user.cookie))).session.privacy;
}

describe("privacy consent", () => {
	it("needs a session", async () => {
		expect((await call("POST", "/privacy/consents", answer)).status).toBe(401);
	});

	it("has no answer until the user gives one, and then the session carries it", async () => {
		const user = await createUser();

		expect(await privacyOf(user)).toBeNull();

		const saved = await call("POST", "/privacy/consents", answer, user.cookie);

		expect(saved.status).toBe(200);
		expect((await readBody(saved)).consent).toMatchObject({ consentVersion: 1, choices: answer.choices, source: "banner" });
		expect(await privacyOf(user)).toMatchObject({ choices: answer.choices });
	});

	it("keeps the history and makes the latest answer the current one", async () => {
		const user = await createUser();

		await call("POST", "/privacy/consents", answer, user.cookie);
		await call(
			"POST",
			"/privacy/consents",
			{ ...answer, choices: { anonymousMetrics: true, improveWithMyData: true }, source: "settings" },
			user.cookie,
		);

		expect(await privacyOf(user)).toMatchObject({ choices: { improveWithMyData: true }, source: "settings" });
		expect(await db.select().from(privacyConsents).where(eq(privacyConsents.userId, user.id))).toHaveLength(2);
	});

	it("records nothing for the same answer again", async () => {
		const user = await createUser();

		await call("POST", "/privacy/consents", answer, user.cookie);
		await call("POST", "/privacy/consents", answer, user.cookie);

		expect(await db.select().from(privacyConsents).where(eq(privacyConsents.userId, user.id))).toHaveLength(1);
	});

	it("refuses a malformed answer", async () => {
		const user = await createUser();

		expect((await call("POST", "/privacy/consents", { ...answer, choices: { anonymousMetrics: "yes" } }, user.cookie)).status).toBe(400);
	});

	it("can't be changed or deleted in the database", async () => {
		const user = await createUser();
		await call("POST", "/privacy/consents", answer, user.cookie);

		await expect(execute(db.execute(sql`update privacy_consents set consent_version = 9`))).rejects.toThrow();
		await expect(execute(db.execute(sql`delete from privacy_consents`))).rejects.toThrow();
	});
});
