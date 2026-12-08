import { describe, it } from "vitest";
// Uncomment when you start:
// import { expect } from "vitest";
// import { getStatus, nextDueDate } from "./schedule";

/*
 * Your spec for week 1. Turn each it.todo into a real test, then make it pass. For example:
 *
 *   it("adds the interval to the last done date", () => {
 *     expect(
 *       nextDueDate({ kind: "after_last_done", every: 6, unit: "month" }, "2026-06-15", "2026-12-01"),
 *     ).toBe("2026-12-15");
 *   });
 *
 * Add your own cases as you find edge cases. They make good interview stories.
 */

describe("nextDueDate: after_last_done (dentist, oil change)", () => {
  it.todo("adds the interval to the last done date: 2026-06-15 + 6 months → 2026-12-15");
  it.todo("works with days and weeks: 2026-12-01 + 2 weeks → 2026-12-15");
  it.todo("clamps to the end of a shorter month: 2026-01-31 + 1 month → 2026-02-28");
  it.todo("never done yet → due today");
});

describe("nextDueDate: fixed (birthdays, anniversaries, renewals)", () => {
  it.todo("later this year: anchor 1990-12-25, today 2026-12-07 → 2026-12-25");
  it.todo("already passed this year: anchor 1990-03-14, today 2026-12-07 → 2027-03-14");
  it.todo("today is the day: anchor 2020-12-07, today 2026-12-07 → 2026-12-07");
  it.todo("multi-year repeats count from the anchor: anchor 2023-05-01, every 2 years, today 2026-12-07 → 2027-05-01");
  it.todo("Feb 29 anchor in a non-leap year → Feb 28 or Mar 1 (your call; write down why)");
});

describe("getStatus", () => {
  it.todo("due before today → overdue");
  it.todo("due today → due_soon");
  it.todo("due within remindDaysBefore days → due_soon");
  it.todo("due after that window → later");
});
