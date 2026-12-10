import z from "zod";

import { managedAlertModel } from "../../../models";

export const MAX_ALERTS_PER_PUBLISH = 50;

export const publishAlertsBody = z.object({
  /** The drafts to publish, all or none: if one is invalid, nothing is published. */
  ids: z
    .array(z.string().min(1))
    .min(1, "Escolha ao menos um alerta.")
    .max(MAX_ALERTS_PER_PUBLISH, "Alertas demais de uma vez."),
});

export const publishAlertsResponse = z.object({
  items: z.array(managedAlertModel),
});

export type PublishAlertsBody = z.input<typeof publishAlertsBody>;
export type PublishAlertsResponse = z.infer<typeof publishAlertsResponse>;
