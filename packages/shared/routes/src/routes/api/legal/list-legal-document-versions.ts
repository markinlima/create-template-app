import z from "zod";

import { legalDocumentSummaryModel, legalKind } from "../../../models";

export const listLegalDocumentVersionsParams = z.object({ kind: legalKind });

export const listLegalDocumentVersionsResponse = z.object({
  items: z.array(legalDocumentSummaryModel),
});

export type ListLegalDocumentVersionsResponse = z.infer<
  typeof listLegalDocumentVersionsResponse
>;
