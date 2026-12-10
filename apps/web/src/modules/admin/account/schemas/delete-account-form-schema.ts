import z from "zod";

import { deleteAccountBody } from "@shared/routes/api/auth";

import { m } from "@/gen/i18n/paraglide/messages";

/** The form that confirms the deletion: the code and, optionally, the reason; the reason is always a string in the form. */
export const deleteAccountFormSchema = deleteAccountBody.extend({ reason: z.string().max(500, m.admin_account_reason_too_long()) });
