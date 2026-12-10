import z from "zod";

import { legalDocumentSummaryModel, legalKind } from "../../../models";

export const listLegalDocumentsQuery = z.object({
  kind: legalKind.optional(),
});

export const listLegalDocumentsResponse = z.object({
  items: z.array(legalDocumentSummaryModel),
});

export type ListLegalDocumentsResponse = z.infer<
  typeof listLegalDocumentsResponse
>;
