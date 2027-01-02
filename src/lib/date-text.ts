/** Dates of both calendars as the reader's language writes them. English stays as it was. */
import { DAILY_LOCALES, dailyNumber } from "@/lib/daily-report-texts";
import { formatHijriDate, getHijriAdjustment, getHijriMonthName, gregorianToHijri } from "@/lib/hijri-utils";
import type { TransLang } from "@/lib/islamic-content";

const locale = (lang: TransLang) => (lang === "en" ? "en-US" : DAILY_LOCALES[lang]);

export const dateText = (date: Date, lang: TransLang, options: Intl.DateTimeFormatOptions = { weekday: "long", year: "numeric", month: "long", day: "numeric" }) =>
  date.toLocaleDateString(locale(lang), options);

/** The weekday's short name, or its initial; 0 is Sunday. */
export const weekdayText = (day: number, lang: TransLang, weekday: "short" | "narrow" = "short") => dateText(new Date(2023, 0, 1 + day, 12), lang, { weekday });

export function hijriMonthText(month: number, lang: TransLang) {
  const name = getHijriMonthName(month);
  return lang === "bn" ? name.bangla : namesInArabic(lang) ? name.arabic : name.english;
}

const ERA: Partial<Record<TransLang, string>> = { bn: "হিজরি", ar: "هـ", ur: "ہجری" };

export const yearText = (year: number, lang: TransLang) => (ERA[lang] ? `${dailyNumber(lang)(year)} ${ERA[lang]}` : `${year} AH`);

/** Whether the month's Arabic name adds anything beside the reader's own. */
export const namesInArabic = (lang: TransLang) => lang === "ar" || lang === "ur";

/** The date on a certificate or report: Bangla for a Bangla reader, the English sheet's own otherwise. */
export const reportDate = (date: Date, lang: TransLang) => dateText(date, lang === "bn" ? lang : "en", { day: "numeric", month: "long", year: "numeric" });

export function reportHijri(date: Date, lang: TransLang, country: string) {
  if (lang !== "bn") return formatHijriDate(date, country);
  const hijri = gregorianToHijri(date, getHijriAdjustment(country));
  return `${dailyNumber(lang)(hijri.day)} ${hijriMonthText(hijri.month, lang)} ${yearText(hijri.year, lang)}`;
}
