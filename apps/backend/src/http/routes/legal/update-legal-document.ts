import { eq } from "drizzle-orm";
import Elysia from "elysia";

import { legalDocumentParams, updateLegalDocumentBody, updateLegalDocumentResponse } from "@shared/routes/api/legal";
import { db } from "@backend/db";
import { legalDocuments } from "@backend/db/schema";

import { ConflictError } from "@/errors/http/conflict-error";
import { NotFoundError } from "@/errors/http/not-found-error";
import { abilityPlugin } from "@/http/plugins/ability-plugin";
import { modelPlugin } from "@/http/plugins/model-plugin";
import { toLegalDocumentModel } from "@/mappers/legal";
import { assertCan } from "@/utils/assert-can";
import { defaultResponseDetails, defaultResponses } from "@/utils/responses";

export const updateLegalDocumentRoute = new Elysia()
	.use(modelPlugin())
	.use(abilityPlugin())
	.patch(
		"/:id",
		async ({ params, body, ability, status }) => {
			assertCan({ ability, action: "update", subject: "LegalDocument" });

			const [current] = await db.select({ status: legalDocuments.status }).from(legalDocuments).where(eq(legalDocuments.id, params.id));

			if (!current) {
				throw new NotFoundError("Documento não encontrado.");
			}

			if (current.status === "published") {
				throw new ConflictError("Uma versão publicada não pode ser editada. Publique uma nova versão.", {
					code: "legal.document_published",
				});
			}

			const [document] = await db.update(legalDocuments).set(body).where(eq(legalDocuments.id, params.id)).returning();

			if (!document) {
				throw new NotFoundError("Documento não encontrado.");
			}

			return status(200, { document: toLegalDocumentModel(document) });
		},
		{
			parse: "json",
			params: legalDocumentParams,
			body: updateLegalDocumentBody,
			response: {
				...defaultResponses,
				200: updateLegalDocumentResponse,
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
				operationId: "update-legal-document",
				summary: "Update legal document",
				description:
					"Edits a draft. A published version is immutable: answers 409 `legal.document_published`, and the fix is a new version. Needs the permission to update legal documents.",
				tags: ["Legal"],
				responses: {
					...defaultResponseDetails,
				},
			},
		},
	);
