import { sql } from "drizzle-orm";
import {
  index,
  integer,
  jsonb,
  pgEnum,
  snakeCase,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

import { users } from "./users";

/** Where the answer was given: the question shown to who had not answered, or the switches of the settings page. */
export const privacyConsentSource = pgEnum("privacy_consent_source", [
  "banner",
  "settings",
]);

/**
 * What a user chose about their data, one row per answer. Rows are only inserted (a trigger refuses updates and deletes), so the history
 * proves when each choice was given and when it was withdrawn; the current choice is the latest row.
 * `choices` is a map of the options to true or false: a new option is a new key, with no migration, and a row without the key means "no".
 */
export const privacyConsents = snakeCase.table(
  "privacy_consents",
  {
    id: text().notNull().primaryKey().default(sql`uuidv7()`),
    userId: text()
      .notNull()
      .references(() => users.id),
    /** The version of the privacy question that was asked (`PRIVACY_CONSENT_VERSION` of the web app). */
    consentVersion: integer().notNull(),
    choices: jsonb().$type<Record<string, boolean>>().notNull(),
    source: privacyConsentSource().notNull(),
    answeredAt: timestamp({ precision: 3 }).notNull().defaultNow(),
  },
  (t) => [index().on(t.userId, t.answeredAt)],
);

export type PrivacyConsent = typeof privacyConsents.$inferSelect;
export type PrivacyConsentInput = typeof privacyConsents.$inferInsert;
