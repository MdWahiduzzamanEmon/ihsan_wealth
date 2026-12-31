import { FARD_PRAYERS, fardSlot, type FardPrayer, type SalatRecord } from "@/hooks/use-salat-tracker";
import type { TasbihSession } from "@/hooks/use-tasbih-history";
import type { SadaqahRecord } from "@/components/sadaqah/sadaqah-form";
import { getLocalDateStr } from "@/lib/date-utils";

export const PERIODS = ["month", "lastMonth", "year"] as const;
export type Period = (typeof PERIODS)[number];

export interface Range {
  /** YYYY-MM-DD, both ends included. */
  from: string;
  to: string;
}

const day = (y: number, m: number, d: number) => getLocalDateStr(new Date(y, m, d, 12));
/** That day of the month, or the month's last where it is shorter. */
const sameDay = (y: number, m: number, d: number) => day(y, m, Math.min(d, new Date(y, m + 1, 0).getDate()));

/** The days a period covers, and the same stretch before it to compare with. */
export function periodRanges(period: Period, today = new Date()): { current: Range; previous: Range } {
  const y = today.getFullYear();
  const m = today.getMonth();
  if (period === "year") {
    return { current: { from: day(y, 0, 1), to: getLocalDateStr(today) }, previous: { from: day(y - 1, 0, 1), to: sameDay(y - 1, m, today.getDate()) } };
  }
  const month = (offset: number): Range => ({ from: day(y, m + offset, 1), to: day(y, m + offset + 1, 0) });
  if (period === "lastMonth") return { current: month(-1), previous: month(-2) };
  return { current: { ...month(0), to: getLocalDateStr(today) }, previous: { from: month(-1).from, to: sameDay(y, m - 1, today.getDate()) } };
}

const inRange = (date: string, r: Range) => date >= r.from && date <= r.to;

function daysBetween(from: string, to: string): string[] {
  const days: string[] = [];
  for (const d = new Date(`${from}T12:00:00`); getLocalDateStr(d) <= to; d.setDate(d.getDate() + 1)) days.push(getLocalDateStr(d));
  return days;
}

export interface PrayerCount {
  prayer: FardPrayer;
  onTime: number;
  late: number;
  missed: number;
  unmarked: number;
}

export interface SalatReport {
  prayers: PrayerCount[];
  /** How many of the five were prayed, day by day. */
  days: { date: string; prayed: number }[];
  prayed: number;
  expected: number;
  jamaah: number;
  strongest: FardPrayer | null;
  weakest: FardPrayer | null;
}

/** Null when nothing was tracked in the range. Days before the first record are not held against anyone. */
export function salatReport(records: SalatRecord[], range: Range, today = getLocalDateStr()): SalatReport | null {
  let first = "";
  const marks = new Map<string, SalatRecord>();
  for (const r of records) {
    const slot = r.prayer_type === "fard" && r.status !== "qaza" ? fardSlot(r.prayer_name) : null;
    if (!slot) continue;
    if (!first || r.date < first) first = r.date;
    if (inRange(r.date, range)) marks.set(`${r.date}|${slot}`, r);
  }
  if (marks.size === 0) return null;

  const dates = daysBetween(first > range.from ? first : range.from, range.to);
  const prayers: PrayerCount[] = FARD_PRAYERS.map((prayer) => ({ prayer, onTime: 0, late: 0, missed: 0, unmarked: 0 }));
  let jamaah = 0;
  const days = dates.map((date) => {
    let prayed = 0;
    for (const count of prayers) {
      const r = marks.get(`${date}|${count.prayer}`);
      // Today's later prayers may not have come yet.
      if (!r) count.unmarked += date === today ? 0 : 1;
      else if (r.status === "missed") count.missed++;
      else {
        prayed++;
        if (r.status === "late") count.late++;
        else count.onTime++;
        if (r.in_jamaah) jamaah++;
      }
    }
    return { date, prayed };
  });

  const rate = (c: PrayerCount) => (c.onTime + c.late) / (countOf(c) || 1);
  const ranked = prayers.filter((c) => countOf(c) > 0).sort((a, b) => rate(b) - rate(a));
  const differs = ranked.length > 1 && rate(ranked[0]) !== rate(ranked[ranked.length - 1]);
  return {
    prayers,
    days,
    prayed: prayers.reduce((sum, c) => sum + c.onTime + c.late, 0),
    expected: prayers.reduce((sum, c) => sum + countOf(c), 0),
    jamaah,
    strongest: differs ? ranked[0].prayer : null,
    weakest: differs ? ranked[ranked.length - 1].prayer : null,
  };
}

/** How many days count for a prayer in the report. */
export const countOf = (c: PrayerCount) => c.onTime + c.late + c.missed + c.unmarked;

/** Sums by name, largest first. */
function totals<T>(rows: T[], key: (row: T) => string, amount: (row: T) => number): [string, number][] {
  const sums = new Map<string, number>();
  for (const row of rows) sums.set(key(row), (sums.get(key(row)) ?? 0) + amount(row));
  return [...sums].sort((a, b) => b[1] - a[1]);
}

/** Money is never added across currencies: the one most used leads, the rest are listed beside it. */
export function sadaqahReport(records: SadaqahRecord[], current: Range, previous: Range) {
  const now = records.filter((r) => inRange(r.date, current));
  const byCurrency = totals(now, (r) => r.currency, (r) => r.amount);
  const currency = byCurrency[0]?.[0] ?? records[0]?.currency ?? "";
  const mine = now.filter((r) => r.currency === currency);
  return {
    count: now.length,
    currency,
    total: byCurrency[0]?.[1] ?? 0,
    others: byCurrency.slice(1),
    before: records.filter((r) => r.currency === currency && inRange(r.date, previous)).reduce((sum, r) => sum + r.amount, 0),
    categories: totals(mine, (r) => r.category, (r) => r.amount),
  };
}

export function tasbihReport(sessions: TasbihSession[], range: Range) {
  const mine = sessions.filter((s) => inRange(s.date, range));
  return {
    total: mine.reduce((sum, s) => sum + s.completed_count, 0),
    days: new Set(mine.map((s) => s.date)).size,
    top: totals(mine, (s) => s.custom_text || s.dhikr_type, (s) => s.completed_count).slice(0, 3),
  };
}
