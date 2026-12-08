import { describe, expect, it } from "vitest";
import { describeSchedule, formatDate } from "./format";

describe("describeSchedule", () => {
  it("describes after_last_done schedules", () => {
    expect(
      describeSchedule({ scheduleKind: "after_last_done", repeatEvery: 6, repeatUnit: "month", anchorDate: null }),
    ).toBe("Every 6 months after last done");
  });

  it("describes yearly fixed dates without the year", () => {
    expect(
      describeSchedule({ scheduleKind: "fixed", repeatEvery: 1, repeatUnit: "year", anchorDate: "1990-03-14" }),
    ).toBe("Every year on Mar 14");
  });

  it("describes other fixed schedules with their start date", () => {
    expect(
      describeSchedule({ scheduleKind: "fixed", repeatEvery: 2, repeatUnit: "week", anchorDate: "2026-12-01" }),
    ).toBe("Every 2 weeks from Dec 1, 2026");
  });
});

describe("formatDate", () => {
  it("formats a calendar date without shifting the day", () => {
    expect(formatDate("2026-03-14")).toBe("Mar 14, 2026");
    expect(formatDate("2026-01-01")).toBe("Jan 1, 2026");
  });
});
