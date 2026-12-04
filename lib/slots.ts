import { fromZonedTime, formatInTimeZone } from "date-fns-tz";
import { SCHEDULE, TZ, CLASS_MINUTES, DAYS_AHEAD, MIN_NOTICE_HOURS } from "@/config/availability";

export type Slot = { start: string; end: string };

export function candidateSlots(now = new Date()): Slot[] {
  const out: Slot[] = [];
  const today = formatInTimeZone(now, TZ, "yyyy-MM-dd");
  const earliest = now.getTime() + MIN_NOTICE_HOURS * 3600_000;
  for (let i = 0; i < DAYS_AHEAD; i++) {
    const d = new Date(`${today}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + i);
    const date = d.toISOString().slice(0, 10);
    for (const [from, to] of SCHEDULE[d.getUTCDay()] ?? []) {
      for (let m = from * 60; m + CLASS_MINUTES <= to * 60; m += CLASS_MINUTES) {
        const hh = String(Math.floor(m / 60)).padStart(2, "0");
        const mm = String(m % 60).padStart(2, "0");
        const start = fromZonedTime(`${date}T${hh}:${mm}:00`, TZ);
        if (start.getTime() < earliest) continue;
        const end = new Date(start.getTime() + CLASS_MINUTES * 60_000);
        out.push({ start: start.toISOString(), end: end.toISOString() });
      }
    }
  }
  return out;
}

export function freeSlots(candidates: Slot[], busy: Slot[]): Slot[] {
  return candidates.filter((c) =>
    !busy.some((b) => new Date(b.start) < new Date(c.end) && new Date(b.end) > new Date(c.start))
  );
}
