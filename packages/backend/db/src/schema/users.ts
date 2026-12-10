import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  pgEnum,
  snakeCase,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

/**
 * `active` is a normal account. `marked_for_deletion` was asked to be deleted and waits for the end of the grace period: it has no session, and
 * signing in again cancels the deletion. `deleted` was anonymized and can't be used again.
 */
export const userStatus = pgEnum("user_status", [
  "active",
  "marked_for_deletion",
  "deleted",
]);

/** The user table of Better Auth (`usePlural`), plus `username` (Better Auth's username plugin), `role` and `status`. */
export const users = snakeCase.table(
  "users",
  {
    id: text().notNull().primaryKey().default(sql`uuidv7()`),
    name: text().notNull(),
    email: text().notNull().unique(),
    emailVerified: boolean().notNull().default(false),
    image: text(),
    username: varchar({ length: 255 }).unique(),
    displayUsername: text(),
    role: text().notNull().default("user"),
    status: userStatus().notNull().default("active"),
    createdAt: timestamp({ precision: 3 }).notNull().defaultNow(),
    updatedAt: timestamp({ precision: 3 })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index().on(t.name), index().on(t.status)],
);

export type User = typeof users.$inferSelect;
export type UserInput = typeof users.$inferInsert;
