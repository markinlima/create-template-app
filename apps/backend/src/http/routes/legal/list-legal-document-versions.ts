import { and, desc, eq } from "drizzle-orm";
import Elysia from "elysia";

import { listLegalDocumentVersionsParams, listLegalDocumentVersionsResponse } from "@shared/routes/api/legal";
import { db } from "@backend/db";
import { legalDocuments } from "@backend/db/schema";

import { modelPlugin } from "@/http/plugins/model-plugin";
import { toLegalDocumentSummaryModel } from "@/mappers/legal";
import { defaultResponseDetails, defaultResponses } from "@/utils/responses";

export const listLegalDocumentVersionsRoute = new Elysia().use(modelPlugin()).get(
	"/:kind/versions",
	async ({ params, status, set }) => {
		const rows = await db
			.select()
			.from(legalDocuments)
			.where(and(eq(legalDocuments.kind, params.kind), eq(legalDocuments.status, "published")))
			.orderBy(desc(legalDocuments.version));

		set.headers["cache-control"] = "public, max-age=60";

		return status(200, { items: rows.map(toLegalDocumentSummaryModel) });
	},
	{
		params: listLegalDocumentVersionsParams,
		response: {
			...defaultResponses,
			200: listLegalDocumentVersionsResponse,
		},
		detail: {
			"x-data-shape": "dto",
			"x-cache-entity": "Legal",
			"x-pagination-type": "full",
			operationId: "list-legal-document-versions",
			summary: "List legal document versions",
			description: "The published versions of the terms of use or the privacy policy, newest first, without their text. Public.",
			tags: ["Legal"],
			responses: {
				...defaultResponseDetails,
			},
		},
	},
);
