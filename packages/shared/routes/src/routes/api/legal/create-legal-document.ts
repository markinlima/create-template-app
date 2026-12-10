import z from "zod";

import { legalDocumentModel, legalKind } from "../../../models";

export const MAX_LEGAL_TITLE_LENGTH = 200;
export const MAX_LEGAL_CONTENT_LENGTH = 200_000;

export const createLegalDocumentBody = z.object({
  kind: legalKind,
  title: z
    .string()
    .trim()
    .min(1, "Informe o título.")
    .max(MAX_LEGAL_TITLE_LENGTH, "Título muito longo."),
  content: z
    .string()
    .min(1, "Informe o conteúdo.")
    .max(MAX_LEGAL_CONTENT_LENGTH, "Conteúdo muito longo."),
  /** False for a correction that doesn't change the meaning: users who accepted the previous version aren't asked again. */
  requiresAcceptance: z.boolean().default(true),
});

export const createLegalDocumentResponse = z.object({
  document: legalDocumentModel,
});

export type CreateLegalDocumentBody = z.input<typeof createLegalDocumentBody>;
export type CreateLegalDocumentResponse = z.infer<
  typeof createLegalDocumentResponse
>;
