import { sql } from "drizzle-orm";
import {
  check,
  index,
  jsonb,
  pgEnum,
  snakeCase,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

import { users } from "./users";

export const alertStatus = pgEnum("alert_status", ["draft", "published"]);

/**
 * A notice shown to the users of the app, in the language of `locale`.
 *
 * `type` picks the component of the web app that draws `content` (`markdown` is the built-in one), and `content` is validated
 * against the schema of that type before it is saved. A `draft` can be edited and deleted; publishing it fills `publishedAt` and
 * `startsAt` (when it was left empty) and from then on only `endsAt` can change, which ends the notice earlier or later (a trigger
 * refuses any other update). An alert is shown while `startsAt <= now < endsAt`, so a published alert with a future `startsAt` is
 * scheduled, and one past its `endsAt` is over.
 */
export const alerts = snakeCase.table(
  "alerts",
  {
    id: text().notNull().primaryKey().default(sql`uuidv7()`),
    type: text().notNull(),
    locale: text().notNull(),
    content: jsonb().$type<Record<string, unknown>>().notNull(),
    status: alertStatus().notNull().default("draft"),
    /** When the alert starts to show. `null` in a draft that should start when it is published. */
    startsAt: timestamp({ precision: 3 }),
    endsAt: timestamp({ precision: 3 }).notNull(),
    publishedAt: timestamp({ precision: 3 }),
    createdBy: text().references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp({ precision: 3 }).notNull().defaultNow(),
    updatedAt: timestamp({ precision: 3 })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index().on(t.status, t.locale, t.startsAt, t.endsAt),
    check(
      "alerts_published_fields_check",
      sql`${t.status} = 'draft' OR (${t.startsAt} IS NOT NULL AND ${t.publishedAt} IS NOT NULL)`,
    ),
    check(
      "alerts_period_check",
      sql`${t.startsAt} IS NULL OR ${t.endsAt} > ${t.startsAt}`,
    ),
  ],
);

export type Alert = typeof alerts.$inferSelect;
export type AlertInput = typeof alerts.$inferInsert;
