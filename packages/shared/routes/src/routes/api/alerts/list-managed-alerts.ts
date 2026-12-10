import z from "zod";

import {
  alertImportance,
  alertLocale,
  alertPhase,
  alertVariant,
  managedAlertModel,
} from "../../../models";

export const MAX_ALERTS_PAGE_SIZE = 50;
export const MAX_ALERT_SEARCH_LENGTH = 120;

export const listManagedAlertsQuery = z.object({
  /** The `meta.nextCursor` of the previous page. Omitted: the first page. */
  cursor: z.string().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(MAX_ALERTS_PAGE_SIZE).default(20),
  phase: alertPhase.optional(),
  locale: alertLocale.optional(),
  importance: alertImportance.optional(),
  variant: alertVariant.optional(),
  /** Part of the title, ignoring case. */
  search: z.string().trim().max(MAX_ALERT_SEARCH_LENGTH).optional(),
});

export const listManagedAlertsResponse = z.object({
  /** Newest first. */
  items: z.array(managedAlertModel),
  meta: z.object({ nextCursor: z.string().nullable() }),
});

export type ListManagedAlertsQuery = z.input<typeof listManagedAlertsQuery>;
export type ListManagedAlertsResponse = z.infer<
  typeof listManagedAlertsResponse
>;
