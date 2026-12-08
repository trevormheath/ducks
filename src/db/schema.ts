import { sql } from "drizzle-orm";
import {
  check,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const category = pgEnum("category", ["health", "car", "home", "people", "other"]);
export const repeatUnit = pgEnum("repeat_unit", ["day", "week", "month", "year"]);

// "fixed": repeats on set dates (birthdays, anniversaries, renewals).
// "after_last_done": counts from the last time you did it (dentist, oil change).
export const scheduleKind = pgEnum("schedule_kind", ["fixed", "after_last_done"]);

/** Something to keep up with: a dentist visit, an oil change, a birthday. */
export const items = pgTable(
  "items",
  {
    id: uuid().primaryKey().defaultRandom(),
    // Owner of the item. Everyone is the demo user until accounts exist (see src/lib/current-user.ts).
    userId: text().notNull(),
    name: text().notNull(),
    category: category().notNull().default("other"),
    scheduleKind: scheduleKind().notNull(),
    repeatEvery: integer().notNull(), // e.g. 6 ...
    repeatUnit: repeatUnit().notNull(), // ... "month"
    // Fixed schedules only: the date it all counts from (e.g. the birthday).
    // For after_last_done items, record the last time as a row in `completions` instead.
    anchorDate: date({ mode: "string" }),
    // How many days ahead an item counts as "due soon" (and when its reminder goes out).
    remindDaysBefore: integer().notNull().default(14),
    notes: text(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("items_user_id_idx").on(t.userId),
    check("items_repeat_every_positive", sql`${t.repeatEvery} > 0`),
    check("items_remind_days_not_negative", sql`${t.remindDaysBefore} >= 0`),
    check(
      "items_fixed_needs_anchor_date",
      sql`${t.scheduleKind} <> 'fixed' OR ${t.anchorDate} IS NOT NULL`,
    ),
  ],
);

/** Each time you did something. The latest one drives after_last_done schedules. */
export const completions = pgTable(
  "completions",
  {
    id: uuid().primaryKey().defaultRandom(),
    itemId: uuid()
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    doneOn: date({ mode: "string" }).notNull(),
    note: text(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("completions_item_id_done_on_idx").on(t.itemId, t.doneOn)],
);

export type Item = typeof items.$inferSelect;
export type Completion = typeof completions.$inferSelect;
