import { eq } from "drizzle-orm";
import Elysia from "elysia";

import { getManagedLegalDocumentResponse, legalDocumentParams } from "@shared/routes/api/legal";
import { db } from "@backend/db";
import { legalDocuments } from "@backend/db/schema";

import { NotFoundError } from "@/errors/http/not-found-error";
import { abilityPlugin } from "@/http/plugins/ability-plugin";
import { modelPlugin } from "@/http/plugins/model-plugin";
import { toLegalDocumentModel } from "@/mappers/legal";
import { assertCan } from "@/utils/assert-can";
import { defaultResponseDetails, defaultResponses } from "@/utils/responses";

export const getManagedLegalDocumentRoute = new Elysia()
	.use(modelPlugin())
	.use(abilityPlugin())
	.get(
		"/:id",
		async ({ params, ability, status }) => {
			assertCan({ ability, action: "read", subject: "LegalDocument" });

			const [document] = await db.select().from(legalDocuments).where(eq(legalDocuments.id, params.id));

			if (!document) {
				throw new NotFoundError("Documento não encontrado.");
			}

			return status(200, { document: toLegalDocumentModel(document) });
		},
		{
			params: legalDocumentParams,
			response: {
				...defaultResponses,
				200: getManagedLegalDocumentResponse,
				401: "ErrorModel",
				403: "ErrorModel",
				404: "ErrorModel",
			},
			detail: {
				"x-data-shape": "dto",
				"x-cache-entity": "Legal",
				"x-pagination-type": "none",
				operationId: "get-managed-legal-document",
				summary: "Get legal document to manage",
				description: "A document by id with its text, drafts included, to edit it. Needs the permission to read legal documents.",
				tags: ["Legal"],
				responses: {
					...defaultResponseDetails,
				},
			},
		},
	);
