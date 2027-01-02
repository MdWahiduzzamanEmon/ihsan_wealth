/** Dates of both calendars as the reader's language writes them. English stays as it was. */
import { DAILY_LOCALES, dailyNumber } from "@/lib/daily-report-texts";
import { getHijriMonthName } from "@/lib/hijri-utils";
import type { TransLang } from "@/lib/islamic-content";

const locale = (lang: TransLang) => (lang === "en" ? "en-US" : DAILY_LOCALES[lang]);

export const dateText = (date: Date, lang: TransLang, options: Intl.DateTimeFormatOptions = { weekday: "long", year: "numeric", month: "long", day: "numeric" }) =>
  date.toLocaleDateString(locale(lang), options);

/** The short weekday name; 0 is Sunday. */
export const weekdayText = (day: number, lang: TransLang) => dateText(new Date(2023, 0, 1 + day, 12), lang, { weekday: "short" });

export function hijriMonthText(month: number, lang: TransLang) {
  const name = getHijriMonthName(month);
  return lang === "bn" ? name.bangla : lang === "ar" || lang === "ur" ? name.arabic : name.english;
}

export const yearText = (year: number, lang: TransLang) => (lang === "bn" ? `${dailyNumber(lang)(year)} হিজরি` : `${year} AH`);
