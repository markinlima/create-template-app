import z from "zod";

import { authValidator } from "../../../validators";

export const MAX_ACCOUNT_DELETION_REASON_LENGTH = 500;

export const deleteAccountBody = z.object({
  /** The code sent to the e-mail of the account by `request-account-deletion`. */
  otp: authValidator.otp(),
  /** Why the user leaves; optional. */
  reason: z
    .string()
    .trim()
    .max(MAX_ACCOUNT_DELETION_REASON_LENGTH, "Motivo muito longo.")
    .optional(),
});

export type DeleteAccountBody = z.input<typeof deleteAccountBody>;
