import z from "zod";

import { legalDocumentModel } from "../../../models";

export const publishLegalDocumentBody = z.object({
  /**
   * When the version takes effect. Omitted: now for the first version of a kind, and 15 days from now for the next ones,
   * so the users have time to read the change. A date in the past is moved to now.
   */
  effectiveAt: z.iso.datetime().optional(),
});

export const publishLegalDocumentResponse = z.object({
  document: legalDocumentModel,
});

export type PublishLegalDocumentBody = z.input<typeof publishLegalDocumentBody>;
export type PublishLegalDocumentResponse = z.infer<
  typeof publishLegalDocumentResponse
>;
