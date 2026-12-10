import Elysia from "elysia";

import { savePrivacyConsentBody, savePrivacyConsentResponse } from "@shared/routes/api/privacy";

import { authPlugin } from "@/http/plugins/auth-plugin";
import { modelPlugin } from "@/http/plugins/model-plugin";
import { savePrivacyConsent } from "@/services/privacy/save-privacy-consent";
import { defaultResponseDetails, defaultResponses } from "@/utils/responses";

// NOTE: no e-mail verification needed: the answer about the data doesn't depend on it, and it may be given before the e-mail is verified
export const savePrivacyConsentRoute = new Elysia()
	.use(modelPlugin())
	.use(authPlugin({ requireEmailVerification: false }))
	.post(
		"/consents",
		async ({ body, session, status }) => {
			const consent = await savePrivacyConsent({ userId: session.user.id, ...body });

			return status(200, { consent });
		},
		{
			parse: "json",
			body: savePrivacyConsentBody,
			response: {
				...defaultResponses,
				200: savePrivacyConsentResponse,
				401: "ErrorModel",
				422: "ErrorModel",
			},
			detail: {
				"x-data-shape": "dto",
				"x-cache-entity": "User",
				"x-pagination-type": "none",
				operationId: "save-privacy-consent",
				summary: "Save privacy consent",
				description:
					"Records the answer of the signed-in user about their data (the anonymous metrics and the use of their data). The history is kept; the same answer again records nothing.",
				tags: ["Privacy"],
				responses: {
					...defaultResponseDetails,
				},
			},
		},
	);
