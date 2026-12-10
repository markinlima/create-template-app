import { desc, eq } from "drizzle-orm";
import Elysia from "elysia";

import { listLegalDocumentsQuery, listLegalDocumentsResponse } from "@shared/routes/api/legal";
import { db } from "@backend/db";
import { legalDocuments } from "@backend/db/schema";

import { abilityPlugin } from "@/http/plugins/ability-plugin";
import { modelPlugin } from "@/http/plugins/model-plugin";
import { toLegalDocumentSummaryModel } from "@/mappers/legal";
import { assertCan } from "@/utils/assert-can";
import { defaultResponseDetails, defaultResponses } from "@/utils/responses";

export const listLegalDocumentsRoute = new Elysia()
	.use(modelPlugin())
	.use(abilityPlugin())
	.get(
		"/",
		async ({ query, ability, status }) => {
			assertCan({ ability, action: "read", subject: "LegalDocument" });

			const rows = await db
				.select()
				.from(legalDocuments)
				.where(query.kind ? eq(legalDocuments.kind, query.kind) : undefined)
				.orderBy(desc(legalDocuments.createdAt));

			return status(200, { items: rows.map(toLegalDocumentSummaryModel) });
		},
		{
			query: listLegalDocumentsQuery,
			response: {
				...defaultResponses,
				200: listLegalDocumentsResponse,
				401: "ErrorModel",
				403: "ErrorModel",
			},
			detail: {
				"x-data-shape": "dto",
				"x-cache-entity": "Legal",
				"x-pagination-type": "full",
				operationId: "list-legal-documents",
				summary: "List legal documents",
				description:
					"Every version of the legal documents, drafts included, without their text. Needs the permission to read legal documents.",
				tags: ["Legal"],
				responses: {
					...defaultResponseDetails,
				},
			},
		},
	);
