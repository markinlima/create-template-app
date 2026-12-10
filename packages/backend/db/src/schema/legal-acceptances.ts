import { sql } from "drizzle-orm";
import { index, pgEnum, snakeCase, text, timestamp } from "drizzle-orm/pg-core";

import { legalDocuments } from "./legal-documents";
import { users } from "./users";

/** Where the acceptance happened: the sign-up form, or the prompt shown to a signed-in user. */
export const legalAcceptanceSource = pgEnum("legal_acceptance_source", [
  "sign-up",
  "prompt",
]);

/**
 * The proof that a user accepted the terms of use and the privacy policy: one row per acceptance, with the exact version of each and
 * the hash of its text at that moment. Rows are only inserted: a trigger refuses deletes and updates, except clearing `userId`.
 * `userId` is cleared (not the row deleted) when the account is deleted for good, so the proof outlives the account.
 */
export const legalAcceptances = snakeCase.table(
  "legal_acceptances",
  {
    id: text().notNull().primaryKey().default(sql`uuidv7()`),
    userId: text().references(() => users.id, { onDelete: "set null" }),
    termsDocumentId: text()
      .notNull()
      .references(() => legalDocuments.id, { onDelete: "restrict" }),
    privacyDocumentId: text()
      .notNull()
      .references(() => legalDocuments.id, { onDelete: "restrict" }),
    termsHash: text().notNull(),
    privacyHash: text().notNull(),
    source: legalAcceptanceSource().notNull(),
    acceptedAt: timestamp({ precision: 3 }).notNull().defaultNow(),
  },
  (t) => [
    index().on(t.userId, t.acceptedAt),
    index().on(t.termsDocumentId),
    index().on(t.privacyDocumentId),
  ],
);

export type LegalAcceptance = typeof legalAcceptances.$inferSelect;
export type LegalAcceptanceInput = typeof legalAcceptances.$inferInsert;
