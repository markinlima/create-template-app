import Elysia from "elysia";

import { listAlertsResponse } from "@shared/routes/api/alerts";

import { authPlugin } from "@/http/plugins/auth-plugin";
import { localePlugin } from "@/http/plugins/locale-plugin";
import { modelPlugin } from "@/http/plugins/model-plugin";
import { getActiveAlerts } from "@/services/alerts/get-active-alerts";
import { defaultResponseDetails, defaultResponses } from "@/utils/responses";

export const listAlertsRoute = new Elysia()
	.use(modelPlugin())
	.use(authPlugin())
	.use(localePlugin())
	.get("/", async ({ locale, status }) => status(200, { items: await getActiveAlerts(locale) }), {
		response: {
			...defaultResponses,
			200: listAlertsResponse,
			401: "ErrorModel",
		},
		detail: {
			"x-data-shape": "dto",
			"x-cache-entity": "Alert",
			"x-pagination-type": "full",
			operationId: "list-alerts",
			summary: "List alerts",
			description:
				"The alerts being shown now (published, started and not ended), in the language of the cookie of the web app (`en` when it is missing or unknown).",
			tags: ["Alert"],
			responses: {
				...defaultResponseDetails,
			},
		},
	});
