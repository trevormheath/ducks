/**
 * Resets the demo user's data to a handful of sample items.
 * Dates are relative to today, so the demo always has a mix of overdue, due soon and later.
 *
 * Run with: npm run db:seed
 */
import { loadEnvConfig } from "@next/env";
import { eq } from "drizzle-orm";
import { createDb } from "../src/db/client";
import { completions, items } from "../src/db/schema";
import { DEMO_USER_ID } from "../src/lib/demo-user";

loadEnvConfig(process.cwd());

/** Local calendar date `days` from today (negative = in the past), optionally moved back some years. */
function day(days: number, yearsBack = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setFullYear(d.getFullYear() - yearsBack);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

type Sample = Omit<typeof items.$inferInsert, "userId"> & { lastDoneOn?: string };

const samples: Sample[] = [
  // after_last_done: counts from the last completion
  { name: "Dentist cleaning", category: "health", scheduleKind: "after_last_done", repeatEvery: 6, repeatUnit: "month", lastDoneOn: day(-200) },
  { name: "Oil change", category: "car", scheduleKind: "after_last_done", repeatEvery: 6, repeatUnit: "month", lastDoneOn: day(-170) },
  { name: "Replace furnace filter", category: "home", scheduleKind: "after_last_done", repeatEvery: 3, repeatUnit: "month", lastDoneOn: day(-40) },
  { name: "Annual physical", category: "health", scheduleKind: "after_last_done", repeatEvery: 1, repeatUnit: "year", lastDoneOn: day(-300) },
  // fixed: repeats on set dates
  { name: "Mom's birthday", category: "people", scheduleKind: "fixed", repeatEvery: 1, repeatUnit: "year", anchorDate: day(9, 58) },
  { name: "Anniversary", category: "people", scheduleKind: "fixed", repeatEvery: 1, repeatUnit: "year", anchorDate: day(120, 6) },
  { name: "Renew car registration", category: "car", scheduleKind: "fixed", repeatEvery: 1, repeatUnit: "year", anchorDate: day(30, 2) },
];

async function main() {
  const db = createDb();
  try {
    await db.transaction(async (tx) => {
      // Completions are deleted with their items (on delete cascade).
      await tx.delete(items).where(eq(items.userId, DEMO_USER_ID));

      for (const { lastDoneOn, ...item } of samples) {
        const [row] = await tx
          .insert(items)
          .values({ ...item, userId: DEMO_USER_ID })
          .returning({ id: items.id });
        if (lastDoneOn) {
          await tx.insert(completions).values({ itemId: row.id, doneOn: lastDoneOn });
        }
      }
    });
    console.log(`Seeded ${samples.length} sample items for "${DEMO_USER_ID}".`);
  } finally {
    await db.$client.end();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
