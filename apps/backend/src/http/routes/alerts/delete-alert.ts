import { eq } from "drizzle-orm";
import Elysia from "elysia";

import { alertParams } from "@shared/routes/api/alerts";
import { db } from "@backend/db";
import { alerts } from "@backend/db/schema";

import { NotFoundError } from "@/errors/http/not-found-error";
import { abilityPlugin } from "@/http/plugins/ability-plugin";
import { modelPlugin } from "@/http/plugins/model-plugin";
import { clearActiveAlerts } from "@/services/alerts/alerts-cache";
import { assertCan } from "@/utils/assert-can";
import { noResponse } from "@/utils/no-response";
import { defaultResponseDetails, defaultResponses } from "@/utils/responses";

export const deleteAlertRoute = new Elysia()
	.use(modelPlugin())
	.use(abilityPlugin())
	.delete(
		"/:id",
		async ({ params, ability, status }) => {
			assertCan({ ability, action: "delete", subject: "Alert" });

			const [deleted] = await db.delete(alerts).where(eq(alerts.id, params.id)).returning({ id: alerts.id });

			if (!deleted) {
				throw new NotFoundError("Alerta não encontrado.");
			}

			await clearActiveAlerts();

			return status(204, null);
		},
		{
			params: alertParams,
			response: {
				...defaultResponses,
				204: noResponse(),
				401: "ErrorModel",
				403: "ErrorModel",
				404: "ErrorModel",
			},
			detail: {
				"x-data-shape": "custom",
				"x-cache-entity": "Alert",
				"x-pagination-type": "none",
				operationId: "delete-alert",
				summary: "Delete alert",
				description:
					"Deletes an alert, draft or published (for one created by mistake). Needs the permission to delete alerts, which a plain manager does not have.",
				tags: ["Alert"],
				responses: {
					...defaultResponseDetails,
				},
			},
		},
	);
