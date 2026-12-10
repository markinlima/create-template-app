import { afterAll, beforeAll, describe, expect, it } from "bun:test";

import { eq, sql } from "drizzle-orm";

import { db } from "@backend/db";
import { alerts } from "@backend/db/schema";

import { type Body, call, createUser, execute, readBody } from "@/test/e2e";

const HOUR = 60 * 60 * 1000;

function inHours(hours: number) {
	return new Date(Date.now() + hours * HOUR).toISOString();
}

function markdown(title: string) {
	return { type: "markdown", importance: "low", title, body: `Texto de ${title}` };
}

async function createDraft(manager: { cookie: string }, overrides: Body = {}) {
	const response = await call(
		"POST",
		"/alerts-manage",
		{ locale: "pt-BR", content: markdown("Aviso"), endsAt: inHours(24), ...overrides },
		manager.cookie,
	);
	expect(response.status).toBe(201);

	return (await readBody(response)).alert as Body;
}

async function activeFor(user: { cookie: string }, locale?: string) {
	const cookie = locale ? `${user.cookie}; PARAGLIDE_LOCALE=${locale}` : user.cookie;
	const response = await call("GET", "/alerts", undefined, cookie);
	expect(response.status).toBe(200);

	return (await readBody(response)).items as Body[];
}

describe("alerts", () => {
	let admin: Awaited<ReturnType<typeof createUser>>;
	let manager: Awaited<ReturnType<typeof createUser>>;
	let member: Awaited<ReturnType<typeof createUser>>;

	beforeAll(async () => {
		await db.delete(alerts);
		admin = await createUser({ role: "admin" });
		manager = await createUser({ role: "manager" });
		member = await createUser();
	});

	afterAll(async () => {
		await db.delete(alerts);
	});

	it("needs a session, and keeps the management to who has the permission", async () => {
		expect((await call("GET", "/alerts")).status).toBe(401);
		expect((await call("GET", "/alerts-manage", undefined, member.cookie)).status).toBe(403);
		expect((await call("POST", "/alerts-manage", { locale: "en", content: markdown("x"), endsAt: inHours(1) }, member.cookie)).status).toBe(
			403,
		);
	});

	it("validates the content against the schema of its type", async () => {
		const response = await call(
			"POST",
			"/alerts-manage",
			{ locale: "en", content: { type: "nope", title: "x" }, endsAt: inHours(1) },
			manager.cookie,
		);

		expect(response.status).toBe(400);
	});

	it("refuses an end that is not after the start", async () => {
		const response = await call(
			"POST",
			"/alerts-manage",
			{ locale: "en", content: markdown("x"), startsAt: inHours(5), endsAt: inHours(2) },
			manager.cookie,
		);

		expect(response.status).toBe(400);
	});

	it("shows a draft to nobody and a published alert to the users of its language only", async () => {
		const draft = await createDraft(manager, { locale: "pt-BR", content: markdown("Em português") });

		expect(await activeFor(member, "pt-BR")).toEqual([]);

		const published = await call("POST", "/alerts-manage/publish", { ids: [draft.id] }, manager.cookie);
		expect(published.status).toBe(200);
		expect((await readBody(published)).items[0]).toMatchObject({ status: "published" });

		expect((await activeFor(member, "pt-BR")).map(({ id }) => id)).toEqual([draft.id]);
		expect(await activeFor(member, "en")).toEqual([]);
		// NOTE: an unknown language falls back to english
		expect(await activeFor(member, "fr")).toEqual([]);
	});

	it("starts a published alert with no start right away", async () => {
		const draft = await createDraft(manager, { locale: "en" });
		expect(draft.startsAt).toBeNull();

		const { items } = await readBody(await call("POST", "/alerts-manage/publish", { ids: [draft.id] }, manager.cookie));

		expect(items[0].startsAt).not.toBeNull();
		expect((await activeFor(member, "en")).map(({ id }) => id)).toContain(draft.id);
	});

	it("schedules an alert whose start is in the future", async () => {
		const draft = await createDraft(manager, { locale: "en", startsAt: inHours(2), endsAt: inHours(4) });

		await call("POST", "/alerts-manage/publish", { ids: [draft.id] }, manager.cookie);

		expect((await activeFor(member, "en")).map(({ id }) => id)).not.toContain(draft.id);
	});

	it("publishes several drafts at once, or none if one is invalid", async () => {
		const good = await createDraft(manager, { locale: "en" });
		const ended = await createDraft(manager, { locale: "en", endsAt: inHours(1) });
		await db
			.update(alerts)
			.set({ endsAt: new Date(Date.now() - HOUR) })
			.where(eq(alerts.id, ended.id));

		const refused = await call("POST", "/alerts-manage/publish", { ids: [good.id, ended.id] }, manager.cookie);

		expect(refused.status).toBe(400);
		expect(
			(await readBody(await call("GET", "/alerts-manage?phase=draft", undefined, manager.cookie))).items.map(({ id }: Body) => id),
		).toContain(good.id);

		const missing = await call("POST", "/alerts-manage/publish", { ids: [good.id, "does-not-exist"] }, manager.cookie);
		expect(missing.status).toBe(404);
	});

	it("keeps a published alert immutable but for its end, which ends it", async () => {
		const draft = await createDraft(manager, { locale: "en", content: markdown("Manutenção") });
		await call("POST", "/alerts-manage/publish", { ids: [draft.id] }, manager.cookie);

		const edited = await call("PATCH", `/alerts-manage/${draft.id}`, { content: markdown("Outro") }, manager.cookie);
		expect(edited.status).toBe(409);

		const ended = await call("PATCH", `/alerts-manage/${draft.id}`, { endsAt: new Date(Date.now() + 1000).toISOString() }, manager.cookie);
		expect(ended.status).toBe(200);

		await expect(execute(db.execute(sql`update alerts set locale = 'pt-BR' where id = ${draft.id}`))).rejects.toThrow();
	});

	it("lets a manager edit a draft but only an admin delete an alert", async () => {
		const draft = await createDraft(manager, { locale: "en" });

		const edited = await call("PATCH", `/alerts-manage/${draft.id}`, { content: markdown("Editado") }, manager.cookie);
		expect(edited.status).toBe(200);
		expect((await readBody(edited)).alert.content.title).toBe("Editado");

		expect((await call("DELETE", `/alerts-manage/${draft.id}`, undefined, manager.cookie)).status).toBe(403);
		expect((await call("DELETE", `/alerts-manage/${draft.id}`, undefined, admin.cookie)).status).toBe(204);
		expect((await call("DELETE", `/alerts-manage/${draft.id}`, undefined, admin.cookie)).status).toBe(404);
	});

	describe("listing", () => {
		beforeAll(async () => {
			await db.delete(alerts);

			for (const [index, title] of ["Alfa 100%", "Beta", "Gama", "Delta", "Épsilon"].entries()) {
				await createDraft(manager, {
					locale: index % 2 === 0 ? "pt-BR" : "en",
					content: { ...markdown(title), importance: index === 0 ? "high" : "low", variant: index === 1 ? "warning" : undefined },
				});
			}
		});

		async function list(query = "") {
			const response = await call("GET", `/alerts-manage${query}`, undefined, manager.cookie);
			expect(response.status).toBe(200);

			return (await readBody(response)) as { items: Body[]; meta: { nextCursor: string | null } };
		}

		it("pages newest first with a cursor, and ends with a null cursor", async () => {
			const first = await list("?limit=2");
			expect(first.items.map(({ content }) => content.title)).toEqual(["Épsilon", "Delta"]);
			expect(first.meta.nextCursor).not.toBeNull();

			const second = await list(`?limit=2&cursor=${first.meta.nextCursor}`);
			expect(second.items.map(({ content }) => content.title)).toEqual(["Gama", "Beta"]);

			const third = await list(`?limit=2&cursor=${second.meta.nextCursor}`);
			expect(third.items.map(({ content }) => content.title)).toEqual(["Alfa 100%"]);
			expect(third.meta.nextCursor).toBeNull();
		});

		it("filters by phase, language, importance, type and part of the title", async () => {
			expect((await list("?phase=draft")).items).toHaveLength(5);
			expect((await list("?phase=active")).items).toHaveLength(0);
			expect((await list("?locale=en")).items.map(({ content }) => content.title).sort()).toEqual(["Beta", "Delta"]);
			expect((await list("?importance=high")).items.map(({ content }) => content.title)).toEqual(["Alfa 100%"]);
			expect((await list("?variant=warning")).items.map(({ content }) => content.title)).toEqual(["Beta"]);
			expect((await list("?variant=info")).items).toHaveLength(4);
			expect((await list("?search=GAM")).items.map(({ content }) => content.title)).toEqual(["Gama"]);
		});

		it("searches the characters of a LIKE pattern literally", async () => {
			expect((await list(`?search=${encodeURIComponent("100%")}`)).items).toHaveLength(1);
			expect((await list(`?search=${encodeURIComponent("%")}`)).items).toHaveLength(1);
			expect((await list(`?search=${encodeURIComponent("_")}`)).items).toHaveLength(0);
		});

		it("refuses a page size out of range", async () => {
			expect((await call("GET", "/alerts-manage?limit=0", undefined, manager.cookie)).status).toBe(400);
			expect((await call("GET", "/alerts-manage?limit=51", undefined, manager.cookie)).status).toBe(400);
		});
	});
});
