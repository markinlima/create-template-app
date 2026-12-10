import z from "zod";

import { legalDocumentModel, legalKind } from "../../../models";

export const getLegalDocumentVersionParams = z.object({
  kind: legalKind,
  version: z.coerce.number().int().min(1),
});

export const getLegalDocumentVersionResponse = z.object({
  document: legalDocumentModel,
});

export type GetLegalDocumentVersionResponse = z.infer<
  typeof getLegalDocumentVersionResponse
>;
