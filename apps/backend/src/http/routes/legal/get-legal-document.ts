import { and, desc, eq, lte } from "drizzle-orm";
import Elysia from "elysia";

import { getLegalDocumentParams, getLegalDocumentResponse } from "@shared/routes/api/legal";
import { db } from "@backend/db";
import { legalDocuments } from "@backend/db/schema";

import { NotFoundError } from "@/errors/http/not-found-error";
import { modelPlugin } from "@/http/plugins/model-plugin";
import { toLegalDocumentModel } from "@/mappers/legal";
import { defaultResponseDetails, defaultResponses } from "@/utils/responses";

export const getLegalDocumentRoute = new Elysia().use(modelPlugin()).get(
	"/:kind",
	async ({ params, status, set }) => {
		const [document] = await db
			.select()
			.from(legalDocuments)
			.where(and(eq(legalDocuments.kind, params.kind), eq(legalDocuments.status, "published"), lte(legalDocuments.effectiveAt, new Date())))
			.orderBy(desc(legalDocuments.version))
			.limit(1);

		if (!document) {
			throw new NotFoundError("Documento não encontrado.");
		}

		set.headers["cache-control"] = "public, max-age=60";

		return status(200, { document: toLegalDocumentModel(document) });
	},
	{
		params: getLegalDocumentParams,
		response: {
			...defaultResponses,
			200: getLegalDocumentResponse,
			404: "ErrorModel",
		},
		detail: {
			"x-data-shape": "dto",
			"x-cache-entity": "Legal",
			"x-pagination-type": "none",
			operationId: "get-legal-document",
			summary: "Get legal document",
			description: "The version in effect of the terms of use or the privacy policy, with its text. Public.",
			tags: ["Legal"],
			responses: {
				...defaultResponseDetails,
			},
		},
	},
);
