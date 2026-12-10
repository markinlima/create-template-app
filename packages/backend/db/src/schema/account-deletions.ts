import { sql } from "drizzle-orm";
import { index, snakeCase, text, timestamp } from "drizzle-orm/pg-core";

import { users } from "./users";

/**
 * A request to delete an account: when it was asked, why, and when the account is deleted for good (`deletesAt`, fixed when it is asked, so a
 * later change of the grace period doesn't move it). `cancelledAt` is set when the user comes back before that; `deletedAt` when the account
 * was anonymized. It stays after both, as the history of the requests.
 */
export const accountDeletions = snakeCase.table(
  "account_deletions",
  {
    id: text().notNull().primaryKey().default(sql`uuidv7()`),
    userId: text()
      .notNull()
      .references(() => users.id),
    reason: text(),
    createdAt: timestamp({ precision: 3 }).notNull().defaultNow(),
    deletesAt: timestamp({ precision: 3 }).notNull(),
    deletedAt: timestamp({ precision: 3 }),
    cancelledAt: timestamp({ precision: 3 }),
  },
  (t) => [index().on(t.userId), index().on(t.deletesAt)],
);

export type AccountDeletion = typeof accountDeletions.$inferSelect;
export type AccountDeletionInput = typeof accountDeletions.$inferInsert;
