import z from "zod";

import { alertModel } from "../../../models";

export const listAlertsResponse = z.object({
  /** The alerts the user can see now, in the language of the cookie of the web app (`en` when it is missing or unknown). */
  items: z.array(alertModel),
});

export type ListAlertsResponse = z.infer<typeof listAlertsResponse>;
