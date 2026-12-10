import { and, desc, eq, ilike, lt, sql } from "drizzle-orm";
import Elysia from "elysia";

import { listManagedAlertsQuery, listManagedAlertsResponse } from "@shared/routes/api/alerts";
import { db } from "@backend/db";
import { alerts } from "@backend/db/schema";

import { abilityPlugin } from "@/http/plugins/ability-plugin";
import { modelPlugin } from "@/http/plugins/model-plugin";
import { toManagedAlertModel } from "@/mappers/alerts";
import { getAlertPhaseCondition } from "@/services/alerts/get-alert-phase-condition";
import { escapeLikePattern } from "@/utils/alerts/escape-like-pattern";
import { assertCan } from "@/utils/assert-can";
import { defaultResponseDetails, defaultResponses } from "@/utils/responses";

export const listManagedAlertsRoute = new Elysia()
	.use(modelPlugin())
	.use(abilityPlugin())
	.get(
		"/",
		async ({ query, ability, status }) => {
			assertCan({ ability, action: "read", subject: "Alert" });

			const { cursor, limit, phase, locale, importance, variant, search } = query;

			// NOTE: ids are UUIDv7, so ordering by id is ordering by creation, and the last id of a page is the cursor of the next one
			const rows = await db
				.select()
				.from(alerts)
				.where(
					and(
						cursor ? lt(alerts.id, cursor) : undefined,
						phase ? getAlertPhaseCondition({ phase, now: new Date() }) : undefined,
						locale ? eq(alerts.locale, locale) : undefined,
						importance ? sql`${alerts.content}->>'importance' = ${importance}` : undefined,
						variant ? sql`coalesce(${alerts.content}->>'variant', 'info') = ${variant}` : undefined,
						search ? ilike(sql`${alerts.content}->>'title'`, `%${escapeLikePattern(search)}%`) : undefined,
					),
				)
				.orderBy(desc(alerts.id))
				.limit(limit + 1);

			const page = rows.slice(0, limit);
			const nextCursor = rows.length > limit ? (page.at(-1)?.id ?? null) : null;

			return status(200, { items: page.map(toManagedAlertModel).filter((alert) => alert !== null), meta: { nextCursor } });
		},
		{
			query: listManagedAlertsQuery,
			response: {
				...defaultResponses,
				200: listManagedAlertsResponse,
				401: "ErrorModel",
				403: "ErrorModel",
			},
			detail: {
				"x-data-shape": "dto",
				"x-cache-entity": "Alert",
				"x-pagination-type": "cursor",
				operationId: "list-managed-alerts",
				summary: "List alerts to manage",
				description:
					"Every alert, drafts included, newest first, in pages: pass the `meta.nextCursor` of a page as `cursor` to get the next one. Filter by phase (draft, scheduled, active, ended), language, importance, type and part of the title. Needs the permission to read alerts.",
				tags: ["Alert"],
				responses: {
					...defaultResponseDetails,
				},
			},
		},
	);
