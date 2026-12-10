import z from "zod";

import { legalDocumentModel } from "../../../models";

export const getManagedLegalDocumentResponse = z.object({
  document: legalDocumentModel,
});

export type GetManagedLegalDocumentResponse = z.infer<
  typeof getManagedLegalDocumentResponse
>;
