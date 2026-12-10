import z from "zod";

import { legalStatusModel } from "../../../models";

/** The ids of the versions the user saw: the server accepts them only if they are the current ones. */
export const legalAcceptanceBody = z.object({
  termsDocumentId: z.string().min(1),
  privacyDocumentId: z.string().min(1),
});

export const acceptLegalDocumentsResponse = z.object({
  legal: legalStatusModel,
});

export type LegalAcceptanceBody = z.input<typeof legalAcceptanceBody>;
export type AcceptLegalDocumentsResponse = z.infer<
  typeof acceptLegalDocumentsResponse
>;
