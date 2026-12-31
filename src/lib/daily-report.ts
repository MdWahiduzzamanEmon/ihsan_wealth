import { fardSlot, type SalatRecord } from "@/hooks/use-salat-tracker";
import type { TasbihSession } from "@/hooks/use-tasbih-history";
import type { SadaqahRecord } from "@/components/sadaqah/sadaqah-form";

/** The columns of the report, in the order they are filled and printed. */
export const DAILY_FIELDS = [
  { key: "fard", kind: "count", max: 5 },
  { key: "jamaah", kind: "count", max: 5 },
  { key: "nafl", kind: "check" },
  { key: "quran", kind: "count", max: 6236 },
  { key: "hadith", kind: "count", max: 999 },
  { key: "books", kind: "count", max: 9999 },
  { key: "study", kind: "hours", max: 24 },
  { key: "tasbih", kind: "count", max: 999999 },
  { key: "sadaqah", kind: "count", max: 999999999 },
  { key: "dawah", kind: "count", max: 999 },
  { key: "help", kind: "check" },
  { key: "family", kind: "check" },
  { key: "exercise", kind: "count", max: 1440 },
  { key: "sleep", kind: "hours", max: 24 },
  { key: "news", kind: "check" },
  { key: "review", kind: "check" },
] as const;

export type DailyKey = (typeof DAILY_FIELDS)[number]["key"];
export type DayValues = Partial<Record<DailyKey, number>>;
export interface DayEntry {
  values: DayValues;
  /** What was done that day, in the person's own words. */
  note: string;
  updatedAt: string;
}

/** The longest note a day holds. */
export const NOTE_MAX = 2000;

/** One day out of two writings of it: the first one's figures stand, the second fills what it lacks, and
 *  both notes are kept. Null when the notes together are longer than a day can hold. */
export function combineDays(kept: DayEntry, extra: DayEntry): DayEntry | null {
  const note = kept.note.includes(extra.note) ? kept.note : [kept.note, extra.note].filter(Boolean).join("\n");
  if (note.length > NOTE_MAX) return null;
  return { values: { ...extra.values, ...kept.values }, note, updatedAt: new Date().toISOString() };
}

export const EMPTY_DAY: DayEntry = { values: {}, note: "", updatedAt: "" };

export type Entries = Record<string, DayEntry>;

/** Both copies together; for a day that is in both, the newer one. */
export function mergeDays(a: Entries, b: Entries): Entries {
  const merged = { ...a };
  for (const [date, entry] of Object.entries(b)) {
    if (!merged[date] || merged[date].updatedAt < entry.updatedAt) merged[date] = entry;
  }
  return merged;
}

/** What the trackers already know about a day; a figure they have nothing on is left out. Only gifts in
 *  `currency` are counted: sums of different currencies mean nothing. */
export function fromTrackers(date: string, salat: SalatRecord[], tasbih: TasbihSession[], sadaqah: SadaqahRecord[], currency: string): DayValues {
  const prayed = new Map<string, boolean>();
  let nafl = false;
  for (const r of salat) {
    if (r.date !== date || (r.status !== "prayed" && r.status !== "late")) continue;
    if (r.prayer_type === "nafl") nafl = true;
    const slot = r.prayer_type === "fard" ? fardSlot(r.prayer_name) : null;
    if (slot) prayed.set(slot, r.in_jamaah);
  }
  const dhikr = tasbih.reduce((sum, s) => (s.date === date ? sum + s.completed_count : sum), 0);
  const given = sadaqah.reduce((sum, r) => (r.date === date && r.currency === currency ? sum + r.amount : sum), 0);
  return {
    ...(prayed.size > 0 && { fard: prayed.size, jamaah: [...prayed.values()].filter(Boolean).length }),
    ...(nafl && { nafl: 1 }),
    ...(dhikr > 0 && { tasbih: dhikr }),
    ...(given > 0 && { sadaqah: given }),
  };
}

/** A month's totals and daily averages, over the days that have anything on them. */
export function monthSummary(days: DayValues[]) {
  const filled = days.filter((d) => Object.keys(d).length > 0).length;
  const totals: DayValues = {};
  for (const day of days) {
    for (const { key } of DAILY_FIELDS) {
      if (day[key] !== undefined) totals[key] = (totals[key] ?? 0) + day[key];
    }
  }
  const averages: DayValues = {};
  for (const { key, kind } of DAILY_FIELDS) {
    if (kind !== "check" && totals[key] !== undefined) averages[key] = Math.round((totals[key] / filled) * 10) / 10;
  }
  return { filled, totals, averages };
}
