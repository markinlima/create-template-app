import z from "zod";

import { alertContent, alertLocale, managedAlertModel } from "../../../models";

export const createAlertBody = z
  .object({
    locale: alertLocale,
    content: alertContent,
    /** When it starts to show. Omitted: when it is published. A future date schedules it. */
    startsAt: z.iso.datetime().optional(),
    /** When it stops being shown: the end of an event or of a maintenance. The form suggests one day. */
    endsAt: z.iso.datetime(),
  })
  .refine(
    ({ startsAt, endsAt }) =>
      !startsAt || Date.parse(endsAt) > Date.parse(startsAt),
    { message: "O fim precisa ser depois do início.", path: ["endsAt"] },
  );

export const createAlertResponse = z.object({ alert: managedAlertModel });

export type CreateAlertBody = z.input<typeof createAlertBody>;
export type CreateAlertResponse = z.infer<typeof createAlertResponse>;
