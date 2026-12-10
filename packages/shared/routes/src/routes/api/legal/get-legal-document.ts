import z from "zod";

import { legalDocumentModel, legalKind } from "../../../models";

export const getLegalDocumentParams = z.object({ kind: legalKind });

export const getLegalDocumentResponse = z.object({
  document: legalDocumentModel,
});

export type GetLegalDocumentResponse = z.infer<typeof getLegalDocumentResponse>;
