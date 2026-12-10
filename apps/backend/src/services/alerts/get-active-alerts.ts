import { and, asc, eq, gt, lte } from "drizzle-orm";

import type { Locale } from "@shared/lang";
import type { AlertModel } from "@shared/routes/models";
import { db } from "@backend/db";
import { alerts } from "@backend/db/schema";

import { ALERTS_CACHE_TTL_IN_SECONDS } from "@/constants/alerts";
import { cache } from "@/lib/cache";
import { toAlertModel } from "@/mappers/alerts";

import { getActiveAlertsKey } from "./alerts-cache";

/**
 * The alerts of a language that are being shown: published, started and not ended. Cached for a few seconds, and cleared when an alert is
 * published, ended or deleted. A cached alert can be a few seconds past its end, so the web app also checks `endsAt`.
 */
export async function getActiveAlerts(locale: Locale) {
	const key = getActiveAlertsKey(locale);
	const cached = await cache.get<AlertModel[]>(key);

	if (cached) {
		return cached;
	}

	const now = new Date();
	const rows = await db
		.select()
		.from(alerts)
		.where(and(eq(alerts.status, "published"), eq(alerts.locale, locale), lte(alerts.startsAt, now), gt(alerts.endsAt, now)))
		.orderBy(asc(alerts.startsAt), asc(alerts.id));

	const items = rows.map(toAlertModel).filter((alert) => alert !== null);

	await cache.set({ key, value: items, ttlInSeconds: ALERTS_CACHE_TTL_IN_SECONDS });

	return items;
}
