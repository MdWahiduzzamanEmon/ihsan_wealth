import { SITE_URL } from "@/lib/constants";
import { getHijriAdjustment, gregorianToHijri, hijriToGregorian } from "@/lib/hijri-utils";

/** The first anniversary, by the lunar calendar, of `paidOn` that is today or later. */
export function nextZakatDate(paidOn: Date, today: Date, country: string): Date {
  const adjustment = getHijriAdjustment(country);
  const hijri = gregorianToHijri(paidOn, adjustment);
  let year = hijri.year + 1;
  let due = hijriToGregorian({ ...hijri, year }, adjustment);
  while (due < today) due = hijriToGregorian({ ...hijri, year: ++year }, adjustment);
  return due;
}

/** 20260131, as calendars write a whole day. */
const stamp = (date: Date) =>
  `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;

const dayAfter = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1, 12);

const LINK = `${SITE_URL}/calculator`;

export const googleCalendarUrl = (title: string, date: Date) =>
  `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: "TEMPLATE", text: title, dates: `${stamp(date)}/${stamp(dayAfter(date))}`, details: LINK })}`;

export function calendarFile(title: string, date: Date): string {
  const escape = (text: string) => text.replace(/[\\;,]/g, "\\$&");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//IhsanWealth//Zakat//EN",
    "BEGIN:VEVENT",
    `UID:zakat-${stamp(date)}@ihsanwealth`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "")}`,
    `DTSTART;VALUE=DATE:${stamp(date)}`,
    `DTEND;VALUE=DATE:${stamp(dayAfter(date))}`,
    `SUMMARY:${escape(title)}`,
    `DESCRIPTION:${escape(LINK)}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escape(title)}`,
    "TRIGGER:-P1D",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
