/**
 * Scheduling rules: the heart of the app.
 *
 * YOUR FIRST TASK: implement nextDueDate() and getStatus() so the specs in
 * schedule.test.ts pass. Run `npm run test:watch` while you work.
 *
 * Dates are plain calendar dates ("2026-12-07"), not timestamps: a birthday
 * has no time zone, and this avoids off-by-one-day bugs.
 *
 * A design call for you: should a missed fixed date (like a car registration
 * renewal) stay overdue until you mark it done? Birthdays probably shouldn't;
 * renewals probably should. Decide, then write it down here.
 */

/** A calendar date in "YYYY-MM-DD" form. */
export type IsoDate = string;

export type RepeatUnit = "day" | "week" | "month" | "year";

export type Schedule =
  | { kind: "fixed"; anchorDate: IsoDate; every: number; unit: RepeatUnit }
  | { kind: "after_last_done"; every: number; unit: RepeatUnit };

export type Status = "overdue" | "due_soon" | "later";

/** The next date this item is due. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- remove once implemented
export function nextDueDate(schedule: Schedule, lastDoneOn: IsoDate | null, today: IsoDate): IsoDate {
  throw new Error("nextDueDate is not implemented yet. See schedule.test.ts.");
}

/** Where an item sits on the home screen. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- remove once implemented
export function getStatus(dueOn: IsoDate, today: IsoDate, remindDaysBefore: number): Status {
  throw new Error("getStatus is not implemented yet. See schedule.test.ts.");
}
