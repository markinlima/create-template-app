import Elysia from "elysia";

import { createAlertBody, createAlertResponse } from "@shared/routes/api/alerts";
import { db } from "@backend/db";
import { alerts } from "@backend/db/schema";

import { abilityPlugin } from "@/http/plugins/ability-plugin";
import { modelPlugin } from "@/http/plugins/model-plugin";
import { toAlertRowContent, toManagedAlertModel } from "@/mappers/alerts";
import { assertCan } from "@/utils/assert-can";
import { defaultResponseDetails, defaultResponses } from "@/utils/responses";

export const createAlertRoute = new Elysia()
	.use(modelPlugin())
	.use(abilityPlugin())
	.post(
		"/",
		async ({ body, session, ability, status }) => {
			assertCan({ ability, action: "create", subject: "Alert" });

			const [row] = await db
				.insert(alerts)
				.values({
					...toAlertRowContent(body.content),
					locale: body.locale,
					startsAt: body.startsAt ? new Date(body.startsAt) : null,
					endsAt: new Date(body.endsAt),
					createdBy: session.user.id,
				})
				.returning();

			const alert = row && toManagedAlertModel(row);

			if (!alert) {
				throw new Error("The draft was not created.");
			}

			return status(201, { alert });
		},
		{
			parse: "json",
			body: createAlertBody,
			response: {
				...defaultResponses,
				201: createAlertResponse,
				401: "ErrorModel",
				403: "ErrorModel",
				422: "ErrorModel",
			},
			detail: {
				"x-data-shape": "dto",
				"x-cache-entity": "Alert",
				"x-pagination-type": "none",
				operationId: "create-alert",
				summary: "Create alert",
				description:
					"Creates a draft. `content` is validated against the schema of its `type`. A draft is shown to nobody until it is published. Needs the permission to create alerts.",
				tags: ["Alert"],
				responses: {
					...defaultResponseDetails,
				},
			},
		},
	);
