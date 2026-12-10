import Elysia from "elysia";

import { createLegalDocumentBody, createLegalDocumentResponse } from "@shared/routes/api/legal";
import { db } from "@backend/db";
import { legalDocuments } from "@backend/db/schema";

import { abilityPlugin } from "@/http/plugins/ability-plugin";
import { modelPlugin } from "@/http/plugins/model-plugin";
import { toLegalDocumentModel } from "@/mappers/legal";
import { assertCan } from "@/utils/assert-can";
import { defaultResponseDetails, defaultResponses } from "@/utils/responses";

export const createLegalDocumentRoute = new Elysia()
	.use(modelPlugin())
	.use(abilityPlugin())
	.post(
		"/",
		async ({ body, session, ability, status }) => {
			assertCan({ ability, action: "create", subject: "LegalDocument" });

			const [document] = await db
				.insert(legalDocuments)
				.values({ ...body, createdBy: session.user.id })
				.returning();

			if (!document) {
				throw new Error("The draft was not created.");
			}

			return status(201, { document: toLegalDocumentModel(document) });
		},
		{
			parse: "json",
			body: createLegalDocumentBody,
			response: {
				...defaultResponses,
				201: createLegalDocumentResponse,
				401: "ErrorModel",
				403: "ErrorModel",
				422: "ErrorModel",
			},
			detail: {
				"x-data-shape": "dto",
				"x-cache-entity": "Legal",
				"x-pagination-type": "none",
				operationId: "create-legal-document",
				summary: "Create legal document",
				description:
					"Creates a draft of a legal document. A draft isn't visible to users until it is published. Needs the permission to create legal documents.",
				tags: ["Legal"],
				responses: {
					...defaultResponseDetails,
				},
			},
		},
	);
