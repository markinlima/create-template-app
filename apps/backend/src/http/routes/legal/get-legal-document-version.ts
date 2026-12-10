import { and, eq } from "drizzle-orm";
import Elysia from "elysia";

import { getLegalDocumentVersionParams, getLegalDocumentVersionResponse } from "@shared/routes/api/legal";
import { db } from "@backend/db";
import { legalDocuments } from "@backend/db/schema";

import { NotFoundError } from "@/errors/http/not-found-error";
import { modelPlugin } from "@/http/plugins/model-plugin";
import { toLegalDocumentModel } from "@/mappers/legal";
import { defaultResponseDetails, defaultResponses } from "@/utils/responses";

export const getLegalDocumentVersionRoute = new Elysia().use(modelPlugin()).get(
	"/:kind/versions/:version",
	async ({ params, status, set }) => {
		const [document] = await db
			.select()
			.from(legalDocuments)
			.where(and(eq(legalDocuments.kind, params.kind), eq(legalDocuments.version, params.version), eq(legalDocuments.status, "published")));

		if (!document) {
			throw new NotFoundError("Versão não encontrada.");
		}

		// NOTE: a published version never changes, so it can be cached for longer
		set.headers["cache-control"] = "public, max-age=3600";

		return status(200, { document: toLegalDocumentModel(document) });
	},
	{
		params: getLegalDocumentVersionParams,
		response: {
			...defaultResponses,
			200: getLegalDocumentVersionResponse,
			404: "ErrorModel",
		},
		detail: {
			"x-data-shape": "dto",
			"x-cache-entity": "Legal",
			"x-pagination-type": "none",
			operationId: "get-legal-document-version",
			summary: "Get legal document version",
			description: "One published version of the terms of use or the privacy policy, with its text, to read what a user accepted. Public.",
			tags: ["Legal"],
			responses: {
				...defaultResponseDetails,
			},
		},
	},
);
