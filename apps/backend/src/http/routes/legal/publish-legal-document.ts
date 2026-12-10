import { eq, max, sql } from "drizzle-orm";
import Elysia from "elysia";

import { legalDocumentParams, publishLegalDocumentBody, publishLegalDocumentResponse } from "@shared/routes/api/legal";
import { db } from "@backend/db";
import { legalDocuments } from "@backend/db/schema";

import { LEGAL_NOTICE_DAYS } from "@/constants/legal";
import { ConflictError } from "@/errors/http/conflict-error";
import { NotFoundError } from "@/errors/http/not-found-error";
import { abilityPlugin } from "@/http/plugins/ability-plugin";
import { modelPlugin } from "@/http/plugins/model-plugin";
import { toLegalDocumentModel } from "@/mappers/legal";
import { clearPublishedLegalDocuments } from "@/services/legal/get-published-legal-documents";
import { assertCan } from "@/utils/assert-can";
import { hashLegalContent } from "@/utils/legal/hash-legal-content";
import { resolveEffectiveDate } from "@/utils/legal/resolve-effective-date";
import { defaultResponseDetails, defaultResponses } from "@/utils/responses";

export const publishLegalDocumentRoute = new Elysia()
	.use(modelPlugin())
	.use(abilityPlugin())
	.post(
		"/:id/publish",
		async ({ params, body, ability, status }) => {
			assertCan({ ability, action: "update", subject: "LegalDocument" });

			const document = await db.transaction(async (tx) => {
				const [draft] = await tx.select().from(legalDocuments).where(eq(legalDocuments.id, params.id)).for("update");

				if (!draft) {
					throw new NotFoundError("Documento não encontrado.");
				}

				if (draft.status === "published") {
					throw new ConflictError("Esta versão já foi publicada.", { code: "legal.document_published" });
				}

				// NOTE: one publisher at a time per kind, so two drafts never get the same version number
				await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${`legal-documents:${draft.kind}`}))`);

				const [latest] = await tx
					.select({ version: max(legalDocuments.version) })
					.from(legalDocuments)
					.where(eq(legalDocuments.kind, draft.kind));
				const now = new Date();

				const [published] = await tx
					.update(legalDocuments)
					.set({
						status: "published",
						version: (latest?.version ?? 0) + 1,
						contentHash: hashLegalContent(draft.content),
						publishedAt: now,
						effectiveAt: resolveEffectiveDate({
							now,
							hasPreviousVersion: latest?.version != null,
							noticeDays: LEGAL_NOTICE_DAYS,
							requested: body.effectiveAt ? new Date(body.effectiveAt) : undefined,
						}),
					})
					.where(eq(legalDocuments.id, draft.id))
					.returning();

				if (!published) {
					throw new Error("The draft was not published.");
				}

				return published;
			});

			await clearPublishedLegalDocuments();

			return status(200, { document: toLegalDocumentModel(document) });
		},
		{
			parse: "json",
			params: legalDocumentParams,
			body: publishLegalDocumentBody,
			response: {
				...defaultResponses,
				200: publishLegalDocumentResponse,
				401: "ErrorModel",
				403: "ErrorModel",
				404: "ErrorModel",
				409: "ErrorModel",
				422: "ErrorModel",
			},
			detail: {
				"x-data-shape": "dto",
				"x-cache-entity": "Legal",
				"x-pagination-type": "none",
				operationId: "publish-legal-document",
				summary: "Publish legal document",
				description:
					"Publishes a draft: it gets the next version of its kind, the hash of its text and the date it takes effect (15 days from now unless it is the first version or a date is given). From then on it can't be edited. Needs the permission to update legal documents.",
				tags: ["Legal"],
				responses: {
					...defaultResponseDetails,
				},
			},
		},
	);
