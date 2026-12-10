import { inArray } from "drizzle-orm";
import Elysia from "elysia";

import { publishAlertsBody, publishAlertsResponse } from "@shared/routes/api/alerts";
import { db } from "@backend/db";
import { alerts } from "@backend/db/schema";

import { BadRequestError } from "@/errors/http/bad-request-error";
import { ConflictError } from "@/errors/http/conflict-error";
import { NotFoundError } from "@/errors/http/not-found-error";
import { abilityPlugin } from "@/http/plugins/ability-plugin";
import { modelPlugin } from "@/http/plugins/model-plugin";
import { toManagedAlertModel } from "@/mappers/alerts";
import { clearActiveAlerts } from "@/services/alerts/alerts-cache";
import { getAlertScheduleProblem } from "@/utils/alerts/get-alert-schedule-problem";
import { assertCan } from "@/utils/assert-can";
import { defaultResponseDetails, defaultResponses } from "@/utils/responses";

export const publishAlertsRoute = new Elysia()
	.use(modelPlugin())
	.use(abilityPlugin())
	.post(
		"/publish",
		async ({ body, ability, status }) => {
			assertCan({ ability, action: "update", subject: "Alert" });

			const ids = [...new Set(body.ids)];

			const published = await db.transaction(async (tx) => {
				const drafts = await tx.select().from(alerts).where(inArray(alerts.id, ids)).for("update");

				if (drafts.length !== ids.length) {
					throw new NotFoundError("Algum alerta não foi encontrado.");
				}

				if (drafts.some((alert) => alert.status === "published")) {
					throw new ConflictError("Algum alerta já foi publicado.", { code: "alerts.alert_published" });
				}

				const now = new Date();
				const invalid = drafts.filter(
					(alert) => !toManagedAlertModel(alert) || getAlertScheduleProblem({ startsAt: alert.startsAt, endsAt: alert.endsAt, now }),
				);

				if (invalid.length > 0) {
					throw new BadRequestError(
						`Corrija o conteúdo ou o período destes alertas antes de publicar: ${invalid.map(({ id }) => id).join(", ")}.`,
						{
							code: "alerts.invalid_alerts",
							metadata: { ids: invalid.map(({ id }) => id) },
						},
					);
				}

				const rows = await Promise.all(
					drafts.map(async (alert) => {
						const [row] = await tx
							.update(alerts)
							.set({ status: "published", publishedAt: now, startsAt: alert.startsAt ?? now })
							.where(inArray(alerts.id, [alert.id]))
							.returning();

						return row;
					}),
				);

				return rows;
			});

			await clearActiveAlerts();

			return status(200, { items: published.map((row) => row && toManagedAlertModel(row)).filter((alert) => !!alert) });
		},
		{
			parse: "json",
			body: publishAlertsBody,
			response: {
				...defaultResponses,
				200: publishAlertsResponse,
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
				operationId: "publish-alerts",
				summary: "Publish alerts",
				description:
					"Publishes several drafts at once, all or none: if one has invalid content or a period that has already ended, nothing is published and the answer is 400 `alerts.invalid_alerts` with the ids. An alert with no start begins now; one with a future start is scheduled. From then on only `endsAt` can change. Needs the permission to update alerts.",
				tags: ["Alert"],
				responses: {
					...defaultResponseDetails,
				},
			},
		},
	);
