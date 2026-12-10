import z from "zod";

import { legalDocumentModel } from "../../../models";
import {
  MAX_LEGAL_CONTENT_LENGTH,
  MAX_LEGAL_TITLE_LENGTH,
} from "./create-legal-document";

export const legalDocumentParams = z.object({ id: z.string().min(1) });

export const updateLegalDocumentBody = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Informe o título.")
    .max(MAX_LEGAL_TITLE_LENGTH, "Título muito longo.")
    .optional(),
  content: z
    .string()
    .min(1, "Informe o conteúdo.")
    .max(MAX_LEGAL_CONTENT_LENGTH, "Conteúdo muito longo.")
    .optional(),
  requiresAcceptance: z.boolean().optional(),
});

export const updateLegalDocumentResponse = z.object({
  document: legalDocumentModel,
});

export type UpdateLegalDocumentBody = z.input<typeof updateLegalDocumentBody>;
export type UpdateLegalDocumentResponse = z.infer<
  typeof updateLegalDocumentResponse
>;
