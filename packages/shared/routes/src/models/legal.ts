import z from "zod";

import { ref } from "../utils/ref";

/** The kinds of legal document a user accepts. */
export const legalKind = z.enum(["terms", "privacy"]);

export const legalDocumentStatus = z.enum(["draft", "published"]);

/** A legal document with its text (markdown). `version`, `contentHash` and the dates are `null` while it is a draft. */
export const legalDocumentModel = z
  .object({
    id: z.string(),
    kind: legalKind,
    status: legalDocumentStatus,
    version: z.number().int().nullable(),
    title: z.string(),
    content: z.string(),
    contentHash: z.string().nullable(),
    requiresAcceptance: z.boolean(),
    effectiveAt: z.iso.datetime().nullable(),
    publishedAt: z.iso.datetime().nullable(),
    createdAt: z.iso.datetime(),
  })
  .meta(ref("LegalDocumentModel"));

/** A legal document without its text, for lists. */
export const legalDocumentSummaryModel = z
  .object({
    id: z.string(),
    kind: legalKind,
    status: legalDocumentStatus,
    version: z.number().int().nullable(),
    title: z.string(),
    requiresAcceptance: z.boolean(),
    effectiveAt: z.iso.datetime().nullable(),
    publishedAt: z.iso.datetime().nullable(),
    createdAt: z.iso.datetime(),
  })
  .meta(ref("LegalDocumentSummaryModel"));

/** A document the user still has to accept: `documentId` is the current version of its kind, the one to show and to send back. */
export const legalPendingModel = z.object({
  kind: legalKind,
  documentId: z.string(),
  version: z.number().int(),
  /** When the version that requires the acceptance took effect. */
  effectiveAt: z.iso.datetime(),
});

/** A version already published that takes effect later, to warn the user before it does. */
export const legalUpcomingModel = z.object({
  kind: legalKind,
  documentId: z.string(),
  version: z.number().int(),
  effectiveAt: z.iso.datetime(),
});

/**
 * Where the user stands against the current legal documents, read with the session.
 * `accepted` is false while `pending` has an item. `enforced` is true when a pending acceptance is past its grace period:
 * the app then sends the user to the page where they accept or sign out, instead of only showing a prompt.
 */
export const legalStatusModel = z
  .object({
    accepted: z.boolean(),
    enforced: z.boolean(),
    pending: z.array(legalPendingModel),
    upcoming: z.array(legalUpcomingModel),
  })
  .meta(ref("LegalStatusModel"));

export type LegalKind = z.infer<typeof legalKind>;
export type LegalDocumentStatus = z.infer<typeof legalDocumentStatus>;
export type LegalDocumentModel = z.infer<typeof legalDocumentModel>;
export type LegalDocumentSummaryModel = z.infer<
  typeof legalDocumentSummaryModel
>;
export type LegalPendingModel = z.infer<typeof legalPendingModel>;
export type LegalUpcomingModel = z.infer<typeof legalUpcomingModel>;
export type LegalStatusModel = z.infer<typeof legalStatusModel>;
