import type { IsoDate, RepeatUnit } from "@/lib/schedule";

type ScheduleFields = {
  scheduleKind: "fixed" | "after_last_done";
  repeatEvery: number;
  repeatUnit: RepeatUnit;
  anchorDate: IsoDate | null;
};

/** "Every 6 months after last done", "Every year on Mar 14", "Every 2 weeks from Dec 1, 2026" */
export function describeSchedule(item: ScheduleFields): string {
  const every =
    item.repeatEvery === 1
      ? `Every ${item.repeatUnit}`
      : `Every ${item.repeatEvery} ${item.repeatUnit}s`;

  if (item.scheduleKind === "after_last_done") return `${every} after last done`;
  if (!item.anchorDate) return every;
  if (item.repeatUnit === "year") return `${every} on ${formatDate(item.anchorDate, { withYear: false })}`;
  return `${every} from ${formatDate(item.anchorDate)}`;
}

/** "2026-03-14" → "Mar 14, 2026". Read as UTC so the day never shifts with the viewer's time zone. */
export function formatDate(isoDate: IsoDate, { withYear = true } = {}): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: withYear ? "numeric" : undefined,
    timeZone: "UTC",
  });
}
