import { gregorianToHijri, hijriToGregorian } from "@/lib/hijri-utils";

/** Noon, so that a clock change cannot move a day into its neighbour. */
const noon = (year: number, month: number, day: number) => new Date(year, month, day, 12);

export function monthDays(year: number, month: number): Date[] {
  const count = noon(year, month + 1, 0).getDate();
  return Array.from({ length: count }, (_, i) => noon(year, month, i + 1));
}

/** The days of the Ramadan now running, else of the next one, as the country's moon sighting has it. */
export function ramadanDays(today: Date, adjustment: number): Date[] {
  const hijri = gregorianToHijri(today, adjustment);
  const year = hijri.month > 9 ? hijri.year + 1 : hijri.year;
  const first = hijriToGregorian({ year, month: 9, day: 1 }, adjustment);
  const days: Date[] = [];
  for (let i = 0; i < 31; i++) {
    const day = noon(first.getFullYear(), first.getMonth(), first.getDate() + i);
    if (gregorianToHijri(day, adjustment).month !== 9) break;
    days.push(day);
  }
  return days;
}
