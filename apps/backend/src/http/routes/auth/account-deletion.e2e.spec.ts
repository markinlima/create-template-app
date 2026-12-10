import { describe, expect, it } from "bun:test";

import { eq } from "drizzle-orm";

import { db } from "@backend/db";
import { accountDeletions, accounts, sessions, users } from "@backend/db/schema";

import { deleteExpiredAccountsJob } from "@/cron/delete-expired-accounts";
import { call, createUser, PASSWORD, readBody } from "@/test/e2e";

// The e-mail code is fixed to 123456 under NODE_ENV=test (see lib/auth.ts).
const CODE = "123456";

async function requestDeletion(user: { cookie: string }, reason?: string) {
	expect((await call("POST", "/auth/request-account-deletion", undefined, user.cookie)).status).toBe(204);

	return call("POST", "/auth/delete-account", { otp: CODE, reason }, user.cookie);
}

async function statusOf(userId: string) {
	const [row] = await db.select({ status: users.status }).from(users).where(eq(users.id, userId));

	return row?.status;
}

describe("account deletion", () => {
	it("needs a session and the code sent to the e-mail", async () => {
		const user = await createUser();

		expect((await call("POST", "/auth/request-account-deletion")).status).toBe(401);
		expect((await call("POST", "/auth/delete-account", { otp: CODE })).status).toBe(401);

		await call("POST", "/auth/request-account-deletion", undefined, user.cookie);
		const wrong = await call("POST", "/auth/delete-account", { otp: "000000" }, user.cookie);

		expect(wrong.status).toBe(400);
		expect(await statusOf(user.id)).toBe("active");
	});

	it("marks the account, records the request and ends every session", async () => {
		const user = await createUser();
		const second = await call("POST", "/auth/sign-in", { emailOrUsername: user.email, password: PASSWORD });
		expect(second.status).toBe(200);

		expect((await requestDeletion(user, "não uso mais")).status).toBe(204);

		expect(await statusOf(user.id)).toBe("marked_for_deletion");
		expect(await db.select().from(sessions).where(eq(sessions.userId, user.id))).toHaveLength(0);

		const [deletion] = await db.select().from(accountDeletions).where(eq(accountDeletions.userId, user.id));
		expect(deletion).toMatchObject({ reason: "não uso mais", deletedAt: null, cancelledAt: null });
		expect(deletion?.deletesAt.getTime()).toBeGreaterThan(Date.now() + 29 * 24 * 60 * 60 * 1000);

		expect((await call("GET", "/users/me", undefined, user.cookie)).status).toBe(401);
		expect((await readBody(await call("GET", "/auth/session", undefined, user.cookie))).session).toBeNull();
	});

	it("is cancelled by signing in again with the password", async () => {
		const user = await createUser();
		await requestDeletion(user);

		const wrong = await call("POST", "/auth/sign-in", { emailOrUsername: user.email, password: "senha-errada-123" });
		expect(wrong.status).toBe(401);
		expect(await statusOf(user.id)).toBe("marked_for_deletion");

		const back = await call("POST", "/auth/sign-in", { emailOrUsername: user.email, password: PASSWORD });

		expect(back.status).toBe(200);
		expect(await statusOf(user.id)).toBe("active");

		const [deletion] = await db.select().from(accountDeletions).where(eq(accountDeletions.userId, user.id));
		expect(deletion?.cancelledAt).not.toBeNull();
	});

	it("anonymizes the accounts whose grace period ended, and only those", async () => {
		const expired = await createUser();
		const waiting = await createUser();
		await requestDeletion(expired);
		await requestDeletion(waiting);
		await db
			.update(accountDeletions)
			.set({ deletesAt: new Date(Date.now() - 60_000) })
			.where(eq(accountDeletions.userId, expired.id));

		await deleteExpiredAccountsJob.executeForTesting();

		expect(await statusOf(expired.id)).toBe("deleted");
		expect(await statusOf(waiting.id)).toBe("marked_for_deletion");

		const [row] = await db.select().from(users).where(eq(users.id, expired.id));
		expect(row).toMatchObject({ name: "Usuário excluído", username: null, image: null, emailVerified: false });
		expect(row?.email).toEndWith("@deleted.invalid");
		expect(await db.select().from(accounts).where(eq(accounts.userId, expired.id))).toHaveLength(0);

		const [deletion] = await db.select().from(accountDeletions).where(eq(accountDeletions.userId, expired.id));
		expect(deletion?.deletedAt).not.toBeNull();

		const signIn = await call("POST", "/auth/sign-in", { emailOrUsername: expired.email, password: PASSWORD });
		expect(signIn.status).toBe(401);
	});
});
