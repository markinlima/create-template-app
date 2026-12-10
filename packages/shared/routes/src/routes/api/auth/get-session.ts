import z from "zod";

import {
  legalStatusModel,
  privacyConsentModel,
  sessionModel,
  userModel,
} from "../../../models";

/** `null` when there is no valid session cookie, so the client can tell "signed out" from an error. */
export const getSessionResponse = z.object({
  session: z
    .object({
      user: userModel,
      session: sessionModel,
      legal: legalStatusModel,
      /** The latest answer of the user about their data, or `null` if they never gave one while signed in. */
      privacy: privacyConsentModel.nullable(),
    })
    .nullable(),
});

export type GetSessionResponse = z.infer<typeof getSessionResponse>;
