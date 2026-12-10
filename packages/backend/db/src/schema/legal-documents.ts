import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  pgEnum,
  snakeCase,
  text,
  timestamp,
  unique,
} from "drizzle-orm/pg-core";

import { users } from "./users";

/** The kinds of legal document. Each kind has its own line of versions. */
export const legalDocumentKinds = ["terms", "privacy"] as const;

export const legalDocumentKind = pgEnum("legal_document_kind", [
  ...legalDocumentKinds,
]);

export const legalDocumentStatus = pgEnum("legal_document_status", [
  "draft",
  "published",
]);

/**
 * A version of the terms of use or the privacy policy.
 *
 * A `draft` can be edited and deleted. Publishing it sets `version`, `contentHash`, `publishedAt` and `effectiveAt`, and from then on
 * the row is immutable (a trigger refuses any update), because the acceptances prove what a user agreed to.
 * The current version of a kind is the highest published `version` whose `effectiveAt` has passed.
 */
export const legalDocuments = snakeCase.table(
  "legal_documents",
  {
    id: text().notNull().primaryKey().default(sql`uuidv7()`),
    kind: legalDocumentKind().notNull(),
    status: legalDocumentStatus().notNull().default("draft"),
    version: integer(),
    title: text().notNull(),
    content: text().notNull(),
    contentHash: text(),
    requiresAcceptance: boolean().notNull().default(true),
    effectiveAt: timestamp({ precision: 3 }),
    publishedAt: timestamp({ precision: 3 }),
    createdBy: text().references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp({ precision: 3 }).notNull().defaultNow(),
    updatedAt: timestamp({ precision: 3 })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    unique().on(t.kind, t.version),
    index().on(t.kind, t.status, t.version),
    check(
      "legal_documents_published_fields_check",
      sql`${t.status} = 'draft' OR (${t.version} IS NOT NULL AND ${t.contentHash} IS NOT NULL AND ${t.publishedAt} IS NOT NULL AND ${t.effectiveAt} IS NOT NULL)`,
    ),
  ],
);

export type LegalDocument = typeof legalDocuments.$inferSelect;
export type LegalDocumentInput = typeof legalDocuments.$inferInsert;
