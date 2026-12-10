import z from "zod";

import { userModel } from "../../../models";
import { authValidator, usernameValidator } from "../../../validators";
import { legalAcceptanceBody } from "../legal/accept-legal-documents";

export const signUpBody = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Informe seu nome.")
    .max(100, "Nome muito longo."),
  username: usernameValidator(),
  email: authValidator.email(),
  password: authValidator.password(),
  /**
   * The versions of the terms of use and the privacy policy the user accepted by ticking the boxes. Required while both are published,
   * and it must be the current versions; ignored while there is nothing to accept.
   */
  legal: legalAcceptanceBody.optional(),
});

export const signUpResponse = z.object({
  user: userModel,
});

export type SignUpBody = z.input<typeof signUpBody>;
export type SignUpResponse = z.infer<typeof signUpResponse>;
