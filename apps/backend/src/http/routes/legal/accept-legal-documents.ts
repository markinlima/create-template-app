import Elysia from "elysia";

import { acceptLegalDocumentsResponse, legalAcceptanceBody } from "@shared/routes/api/legal";

import { authPlugin } from "@/http/plugins/auth-plugin";
import { modelPlugin } from "@/http/plugins/model-plugin";
import { getLegalStatus } from "@/services/legal/get-legal-status";
import { recordLegalAcceptance } from "@/services/legal/record-legal-acceptance";
import { defaultResponseDetails, defaultResponses } from "@/utils/responses";

export const acceptLegalDocumentsRoute = new Elysia()
	.use(modelPlugin())
	.use(authPlugin())
	.post(
		"/acceptances",
		async ({ body, session, status }) => {
			await recordLegalAcceptance({ userId: session.user.id, ...body, source: "prompt" });

			return status(200, { legal: await getLegalStatus(session.user.id) });
		},
		{
			parse: "json",
			body: legalAcceptanceBody,
			response: {
				...defaultResponses,
				200: acceptLegalDocumentsResponse,
				401: "ErrorModel",
				409: "ErrorModel",
			},
			detail: {
				"x-data-shape": "dto",
				"x-cache-entity": "User",
				"x-pagination-type": "none",
				operationId: "accept-legal-documents",
				summary: "Accept legal documents",
				description:
					"Records that the user accepted the terms of use and the privacy policy, by the ids of the versions they saw. Answers 409 `legal.document_outdated` when those are no longer the current versions.",
				tags: ["Legal"],
				responses: {
					...defaultResponseDetails,
				},
			},
		},
	);
