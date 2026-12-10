import { afterAll, beforeAll, describe, expect, it } from "bun:test";

import { eq, sql } from "drizzle-orm";

import { db } from "@backend/db";
import { legalAcceptances } from "@backend/db/schema";

import { type Body, call, createUser, execute, readBody, resetLegalDocuments } from "@/test/e2e";

async function publish(
	admin: { cookie: string },
	kind: "terms" | "privacy",
	options: { requiresAcceptance?: boolean; effectiveAt?: string } = {},
) {
	const created = await call(
		"POST",
		"/legal-documents",
		{
			kind,
			title: kind === "terms" ? "Termos" : "Privacidade",
			content: `# ${kind}\n\ntexto`,
			requiresAcceptance: options.requiresAcceptance,
		},
		admin.cookie,
	);
	expect(created.status).toBe(201);

	const { document } = await readBody(created);
	const published = await call("POST", `/legal-documents/${document.id}/publish`, { effectiveAt: options.effectiveAt }, admin.cookie);
	expect(published.status).toBe(200);

	return (await readBody(published)).document as Body;
}

async function legalOf(user: { cookie: string }) {
	const { session } = await readBody(await call("GET", "/auth/session", undefined, user.cookie));

	return session.legal as Body;
}

describe("legal documents", () => {
	let admin: Awaited<ReturnType<typeof createUser>>;
	let manager: Awaited<ReturnType<typeof createUser>>;
	let member: Awaited<ReturnType<typeof createUser>>;

	beforeAll(async () => {
		await resetLegalDocuments();

		admin = await createUser({ role: "admin" });
		manager = await createUser({ role: "manager" });
		// NOTE: created before anything is published, so it is the user who has to accept later
		member = await createUser();
	});

	afterAll(resetLegalDocuments);

	it("keeps drafts away from users and answers 404 while nothing is published", async () => {
		expect((await call("GET", "/legal/terms")).status).toBe(404);

		const created = await call("POST", "/legal-documents", { kind: "terms", title: "Termos", content: "rascunho" }, manager.cookie);
		expect(created.status).toBe(201);
		const { document } = await readBody(created);
		expect(document).toMatchObject({ status: "draft", version: null, effectiveAt: null });

		const { id } = document;
		const read = await call("GET", `/legal-documents/${id}`, undefined, manager.cookie);

		expect(read.status).toBe(200);
		expect((await readBody(read)).document).toMatchObject({ id, content: "rascunho", status: "draft" });
		expect((await call("GET", `/legal-documents/${id}`, undefined, member.cookie)).status).toBe(403);
		expect((await call("GET", "/legal-documents/does-not-exist", undefined, manager.cookie)).status).toBe(404);

		expect((await call("GET", "/legal/terms")).status).toBe(404);
		expect((await readBody(await call("GET", "/legal/terms/versions"))).items).toEqual([]);
	});

	it("lets only people with the permission create drafts", async () => {
		const body = { kind: "terms", title: "Termos", content: "texto" };

		expect((await call("POST", "/legal-documents", body)).status).toBe(401);
		expect((await call("POST", "/legal-documents", body, member.cookie)).status).toBe(403);
		expect((await call("POST", "/legal-documents", body, manager.cookie)).status).toBe(201);
	});

	it("edits a draft and refuses to edit a published version", async () => {
		const created = await readBody(
			await call("POST", "/legal-documents", { kind: "privacy", title: "Rascunho", content: "texto" }, manager.cookie),
		);

		const edited = await call("PATCH", `/legal-documents/${created.document.id}`, { title: "Título corrigido" }, manager.cookie);
		expect(edited.status).toBe(200);
		expect((await readBody(edited)).document.title).toBe("Título corrigido");

		await call("POST", `/legal-documents/${created.document.id}/publish`, {}, manager.cookie);

		const refused = await call("PATCH", `/legal-documents/${created.document.id}`, { title: "Outro" }, manager.cookie);
		expect(refused.status).toBe(409);
		expect((await readBody(refused)).code).toBe("legal.document_published");

		// NOTE: the database refuses it too, even for code that skips the route
		await expect(execute(db.execute(sql`update legal_documents set content = 'x' where id = ${created.document.id}`))).rejects.toThrow();
	});

	describe("publishing", () => {
		it("numbers versions per kind, starting in effect now, and hashes the text", async () => {
			await resetLegalDocuments();

			const terms = await publish(manager, "terms");
			const privacy = await publish(manager, "privacy");

			expect(terms).toMatchObject({ kind: "terms", status: "published", version: 1 });
			expect(privacy).toMatchObject({ kind: "privacy", version: 1 });
			expect(terms.contentHash).toMatch(/^[0-9a-f]{64}$/);
			expect(new Date(terms.effectiveAt).getTime()).toBeLessThanOrEqual(Date.now());

			const current = await readBody(await call("GET", "/legal/terms"));
			expect(current.document.id).toBe(terms.id);
			expect(current.document.content).toContain("texto");
		});

		it("gives a later version the notice period before it takes effect", async () => {
			const second = await publish(manager, "terms");
			const inDays = (new Date(second.effectiveAt).getTime() - Date.now()) / (24 * 60 * 60 * 1000);

			expect(second.version).toBe(2);
			expect(inDays).toBeGreaterThan(14);
			expect(inDays).toBeLessThanOrEqual(15);

			// NOTE: still the first version in effect
			expect((await readBody(await call("GET", "/legal/terms"))).document.version).toBe(1);
			expect((await readBody(await call("GET", "/legal/terms/versions/2"))).document.id).toBe(second.id);
			expect((await readBody(await call("GET", "/legal/terms/versions"))).items.map((item: Body) => item.version)).toEqual([2, 1]);
		});
	});

	describe("accepting", () => {
		it("asks a user who never accepted, and stops asking once they do", async () => {
			await resetLegalDocuments();
			const terms = await publish(manager, "terms");
			const privacy = await publish(manager, "privacy");

			const before = await legalOf(member);
			expect(before.accepted).toBe(false);
			expect(before.pending.map((item: Body) => item.kind).sort()).toEqual(["privacy", "terms"]);

			const outdated = await call("POST", "/legal/acceptances", { termsDocumentId: "old", privacyDocumentId: privacy.id }, member.cookie);
			expect(outdated.status).toBe(409);
			expect((await readBody(outdated)).code).toBe("legal.document_outdated");

			const accepted = await call(
				"POST",
				"/legal/acceptances",
				{ termsDocumentId: terms.id, privacyDocumentId: privacy.id },
				member.cookie,
			);
			expect(accepted.status).toBe(200);
			expect((await readBody(accepted)).legal).toMatchObject({ accepted: true, pending: [] });

			expect(await legalOf(member)).toMatchObject({ accepted: true });

			// NOTE: sending it again records nothing new
			await call("POST", "/legal/acceptances", { termsDocumentId: terms.id, privacyDocumentId: privacy.id }, member.cookie);
			const rows = await db.select().from(legalAcceptances).where(eq(legalAcceptances.userId, member.id));
			expect(rows).toHaveLength(1);
			expect(rows[0]).toMatchObject({ termsHash: terms.contentHash, privacyHash: privacy.contentHash, source: "prompt" });
		});

		it("requires a session", async () => {
			expect((await call("POST", "/legal/acceptances", { termsDocumentId: "a", privacyDocumentId: "b" })).status).toBe(401);
		});

		it("asks again for a new version that takes effect, and not for a correction", async () => {
			const termsV2 = await publish(manager, "terms", { effectiveAt: new Date().toISOString() });

			const pending = await legalOf(member);
			expect(pending.accepted).toBe(false);
			expect(pending.pending).toMatchObject([{ kind: "terms", documentId: termsV2.id, version: 2 }]);

			const privacy = (await readBody(await call("GET", "/legal/privacy"))).document;
			await call("POST", "/legal/acceptances", { termsDocumentId: termsV2.id, privacyDocumentId: privacy.id }, member.cookie);

			await publish(manager, "terms", { requiresAcceptance: false, effectiveAt: new Date().toISOString() });
			expect((await legalOf(member)).accepted).toBe(true);
		});

		it("warns about a version that takes effect later, without asking yet", async () => {
			const later = await publish(manager, "privacy");

			const legal = await legalOf(member);
			expect(legal.accepted).toBe(true);
			expect(legal.upcoming).toMatchObject([{ kind: "privacy", documentId: later.id, version: 2 }]);
		});

		it("is required at sign-up while both documents are published, and recorded with the account", async () => {
			const terms = (await readBody(await call("GET", "/legal/terms"))).document;
			const privacy = (await readBody(await call("GET", "/legal/privacy"))).document;
			const account = {
				name: "Ana Teste",
				username: `su_${Date.now().toString(36)}`.slice(0, 30),
				email: `su.${Date.now().toString(36)}@example.test`,
				password: "Senha-forte-123",
			};

			const missing = await call("POST", "/auth/sign-up", account);
			expect(missing.status).toBe(400);
			expect((await readBody(missing)).code).toBe("legal.acceptance_required");

			const outdated = await call("POST", "/auth/sign-up", {
				...account,
				legal: { termsDocumentId: "old", privacyDocumentId: privacy.id },
			});
			expect(outdated.status).toBe(409);

			const created = await call("POST", "/auth/sign-up", {
				...account,
				legal: { termsDocumentId: terms.id, privacyDocumentId: privacy.id },
			});
			expect(created.status).toBe(201);

			const [row] = await db
				.select()
				.from(legalAcceptances)
				.where(eq(legalAcceptances.userId, (await readBody(created)).user.id));
			expect(row).toMatchObject({ termsDocumentId: terms.id, privacyDocumentId: privacy.id, source: "sign-up" });
		});
	});

	describe("deleting", () => {
		it("lets only an admin delete, and only what no one accepted and isn't in effect", async () => {
			await resetLegalDocuments();
			const termsV1 = await publish(manager, "terms");
			const privacyV1 = await publish(manager, "privacy");
			await call("POST", "/legal/acceptances", { termsDocumentId: termsV1.id, privacyDocumentId: privacyV1.id }, member.cookie);

			const termsV2 = await publish(manager, "terms");
			const draft = (
				await readBody(await call("POST", "/legal-documents", { kind: "terms", title: "Errado", content: "x" }, manager.cookie))
			).document;

			expect((await call("DELETE", `/legal-documents/${draft.id}`, undefined, manager.cookie)).status).toBe(403);

			const accepted = await call("DELETE", `/legal-documents/${termsV1.id}`, undefined, admin.cookie);
			expect(accepted.status).toBe(409);
			expect((await readBody(accepted)).code).toBe("legal.document_accepted");

			expect((await call("DELETE", `/legal-documents/${draft.id}`, undefined, admin.cookie)).status).toBe(204);
			expect((await call("DELETE", `/legal-documents/${termsV2.id}`, undefined, admin.cookie)).status).toBe(204);
			expect((await call("DELETE", `/legal-documents/${draft.id}`, undefined, admin.cookie)).status).toBe(404);
		});

		it("refuses to delete the version in effect, and keeps acceptances untouchable", async () => {
			await resetLegalDocuments();
			const terms = await publish(manager, "terms");
			const privacy = await publish(manager, "privacy");

			const current = await call("DELETE", `/legal-documents/${terms.id}`, undefined, admin.cookie);
			expect(current.status).toBe(409);
			expect((await readBody(current)).code).toBe("legal.document_current");

			await call("POST", "/legal/acceptances", { termsDocumentId: terms.id, privacyDocumentId: privacy.id }, member.cookie);

			await expect(execute(db.execute(sql`delete from legal_acceptances`))).rejects.toThrow();
			await expect(execute(db.execute(sql`update legal_acceptances set terms_hash = 'x'`))).rejects.toThrow();
		});
	});

	it("lists the documents, drafts included, for who can read them", async () => {
		expect((await call("GET", "/legal-documents", undefined, member.cookie)).status).toBe(403);

		const listed = await call("GET", "/legal-documents?kind=terms", undefined, manager.cookie);
		expect(listed.status).toBe(200);
		expect((await readBody(listed)).items.every((item: Body) => item.kind === "terms")).toBe(true);
	});
});
