import Elysia from "elysia";

import { authPlugin } from "@/http/plugins/auth-plugin";
import { localePlugin } from "@/http/plugins/locale-plugin";
import { modelPlugin } from "@/http/plugins/model-plugin";
import { auth } from "@/lib/auth";
import { runWithLocale } from "@/lib/locale-context";
import { noResponse } from "@/utils/no-response";
import { defaultResponseDetails, defaultResponses } from "@/utils/responses";

export const requestAccountDeletionRoute = new Elysia()
	.use(modelPlugin())
	.use(authPlugin())
	.use(localePlugin())
	.post(
		"/request-account-deletion",
		async ({ session, status, locale }) => {
			await runWithLocale(locale, () =>
				auth.api.sendVerificationOTP({
					body: {
						// NOTE: Better Auth has no custom type of code, so this one is the e-mail verification type
						type: "email-verification",
						email: session.user.email,
					},
				}),
			);

			return status(204, null);
		},
		{
			response: {
				...defaultResponses,
				204: noResponse(),
				401: "ErrorModel",
			},
			detail: {
				"x-data-shape": undefined,
				"x-cache-entity": undefined,
				"x-pagination-type": undefined,
				operationId: "request-account-deletion",
				summary: "Request account deletion",
				description: "Sends a code to the e-mail of the signed-in account. The code confirms `delete-account`.",
				tags: ["Auth"],
				responses: {
					...defaultResponseDetails,
				},
			},
		},
	);
