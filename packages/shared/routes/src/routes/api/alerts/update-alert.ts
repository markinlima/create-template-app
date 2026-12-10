import z from "zod";

import { alertContent, alertLocale, managedAlertModel } from "../../../models";

/**
 * A draft takes any field. A published alert is immutable but for `endsAt`, which ends it earlier or later: any other field answers 409.
 * `startsAt: null` clears the start, so the alert starts when it is published.
 */
export const updateAlertBody = z.object({
  locale: alertLocale.optional(),
  content: alertContent.optional(),
  startsAt: z.iso.datetime().nullable().optional(),
  endsAt: z.iso.datetime().optional(),
});

export const updateAlertResponse = z.object({ alert: managedAlertModel });

export type UpdateAlertBody = z.input<typeof updateAlertBody>;
export type UpdateAlertResponse = z.infer<typeof updateAlertResponse>;
