import { eq } from "drizzle-orm";
import Elysia from "elysia";

import { alertParams, updateAlertBody, updateAlertResponse } from "@shared/routes/api/alerts";
import { db } from "@backend/db";
import { alerts } from "@backend/db/schema";

import { BadRequestError } from "@/errors/http/bad-request-error";
import { ConflictError } from "@/errors/http/conflict-error";
import { NotFoundError } from "@/errors/http/not-found-error";
import { abilityPlugin } from "@/http/plugins/ability-plugin";
import { modelPlugin } from "@/http/plugins/model-plugin";
import { toAlertRowContent, toManagedAlertModel } from "@/mappers/alerts";
import { clearActiveAlerts } from "@/services/alerts/alerts-cache";
import { assertCan } from "@/utils/assert-can";
import { defaultResponseDetails, defaultResponses } from "@/utils/responses";

export const updateAlertRoute = new Elysia()
	.use(modelPlugin())
	.use(abilityPlugin())
	.patch(
		"/:id",
		async ({ params, body, ability, status }) => {
			assertCan({ ability, action: "update", subject: "Alert" });

			const [current] = await db.select().from(alerts).where(eq(alerts.id, params.id));

			if (!current) {
				throw new NotFoundError("Alerta não encontrado.");
			}

			const { endsAt, ...rest } = body;

			if (current.status === "published" && Object.values(rest).some((value) => value !== undefined)) {
				throw new ConflictError("Um alerta publicado só pode ter o fim alterado.", { code: "alerts.alert_published" });
			}

			const startsAt = body.startsAt === undefined ? current.startsAt : body.startsAt ? new Date(body.startsAt) : null;
			const nextEndsAt = endsAt ? new Date(endsAt) : current.endsAt;

			if (startsAt && nextEndsAt <= startsAt) {
				throw new BadRequestError("O fim precisa ser depois do início.", { code: "alerts.ends_before_start" });
			}

			const [row] = await db
				.update(alerts)
				.set({
					...(body.content ? toAlertRowContent(body.content) : {}),
					...(body.locale ? { locale: body.locale } : {}),
					startsAt,
					endsAt: nextEndsAt,
				})
				.where(eq(alerts.id, params.id))
				.returning();

			const alert = row && toManagedAlertModel(row);

			if (!alert) {
				throw new NotFoundError("Alerta não encontrado.");
			}

			if (alert.status === "published") {
				await clearActiveAlerts();
			}

			return status(200, { alert });
		},
		{
			parse: "json",
			params: alertParams,
			body: updateAlertBody,
			response: {
				...defaultResponses,
				200: updateAlertResponse,
				400: "ErrorModel",
				401: "ErrorModel",
				403: "ErrorModel",
				404: "ErrorModel",
				409: "ErrorModel",
				422: "ErrorModel",
			},
			detail: {
				"x-data-shape": "dto",
				"x-cache-entity": "Alert",
				"x-pagination-type": "none",
				operationId: "update-alert",
				summary: "Update alert",
				description:
					"Edits a draft. A published alert is immutable but for `endsAt`: it ends the alert earlier or later, and any other field answers 409 `alerts.alert_published`. Needs the permission to update alerts.",
				tags: ["Alert"],
				responses: {
					...defaultResponseDetails,
				},
			},
		},
	);
