"use client";

import { locationNote, methodLabel } from "@/lib/display-time";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronLeft, ChevronRight, Printer } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { PrayerSettingsBar } from "@/components/prayer-times/prayer-settings-bar";
import { Button } from "@/components/ui/button";
import { ListSkeleton } from "@/components/ui/custom/loading-skeleton";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useLocation } from "@/hooks/use-location";
import { usePrayerSettings } from "@/hooks/use-prayer-settings";
import { useReverseGeocode } from "@/hooks/use-reverse-geocode";
import { useToday } from "@/hooks/use-today";
import { DAILY_LOCALES, dailyNumber } from "@/lib/daily-report-texts";
import { getHijriAdjustment, getHijriMonthName, gregorianToHijri } from "@/lib/hijri-utils";
import { getLangFromCountry, PRAYER_PAGE_TEXTS, type TransLang } from "@/lib/islamic-content";
import { calculatePrayerTimes, CALCULATION_METHODS, parseTimeToMinutes, type PrayerTimes } from "@/lib/prayer-times-calc";
import { monthDays, ramadanDays } from "@/lib/timetable";
import { TOOL_TEXTS } from "@/lib/tool-texts";
import { cn } from "@/lib/utils";
import { DEFAULT_FORM_DATA, type ZakatFormData } from "@/types/zakat";

type Column = "fajr" | "sunrise" | "dhuhr" | "asr" | "maghrib" | "isha";

const MONTH_COLUMNS: Column[] = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
const RAMADAN_COLUMNS: Column[] = ["fajr", "maghrib"];
/** For a fast, minutes kept in hand: suhoor shown that much before Fajr, iftar that much after sunset.
 *  The reckoning can be out by up to two minutes. */
const FAST_MARGIN: Partial<Record<Column, number>> = { fajr: -2, maghrib: 2 };

export default function TimetablePage() {
  const [formData] = useLocalStorage<ZakatFormData>("zakat-calculator-data", DEFAULT_FORM_DATA);
  const { method, asrJuristic, setMethod, setAsrJuristic, country, clockCountry } = usePrayerSettings();
  const { latitude, longitude, error } = useLocation(country);
  const today = useToday();
  const [ramadan, setRamadan] = useState(false);
  const [offset, setOffset] = useState(0);

  const lang = getLangFromCountry(formData.country) as TransLang;
  const place = useReverseGeocode(latitude, longitude, lang);
  const t = TOOL_TEXTS[lang];
  const pageText = PRAYER_PAGE_TEXTS[lang];
  const locale = DAILY_LOCALES[lang];
  // The moon sighting of where the times are for, not of the language chosen.
  const adjustment = getHijriAdjustment(clockCountry);

  // The month shown, counted from today's.
  const month = useMemo(() => {
    if (!today) return null;
    const [year, m] = today.split("-").map(Number);
    return new Date(year, m - 1 + offset, 1, 12);
  }, [today, offset]);

  const rows = useMemo(() => {
    if (!month || latitude === null || longitude === null) return null;
    const days = ramadan ? ramadanDays(new Date(`${today}T12:00:00`), adjustment) : monthDays(month.getFullYear(), month.getMonth());
    return days.map((date) => ({ date, times: calculatePrayerTimes(date, latitude, longitude, method, asrJuristic) }));
  }, [month, latitude, longitude, ramadan, today, adjustment, method, asrJuristic]);

  const clock = useMemo(() => new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }), [locale]);
  // As printed timetables do, no AM or PM: the column says which it is.
  const time = (times: PrayerTimes, column: Column) =>
    clock.formatToParts(new Date(2000, 0, 1, 0, parseTimeToMinutes(times[column]) + ((ramadan && FAST_MARGIN[column]) || 0))).filter((part) => part.type !== "dayPeriod").map((part) => part.value).join("").trim();
  const number = dailyNumber(lang);

  const hijri = (date: Date) => {
    const h = gregorianToHijri(date, adjustment);
    const name = getHijriMonthName(h.month);
    return `${number(h.day)} ${lang === "bn" ? name.bangla : lang === "ar" || lang === "ur" ? name.arabic : name.english}`;
  };

  const columns = ramadan ? RAMADAN_COLUMNS : MONTH_COLUMNS;
  const label = (column: Column) => (ramadan && column === "fajr" ? t.sehriEnds : ramadan && column === "maghrib" ? t.iftar : t[column]);
  const heading = !month
    ? ""
    : ramadan
      ? `${t.ramadan}${rows?.length ? ` ${number(gregorianToHijri(rows[0].date, adjustment).year)}` : ""}`
      : month.toLocaleDateString(locale, { month: "long", year: "numeric" });

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-emerald-50/30 via-white to-amber-50/20 print:bg-none" dir={lang === "ar" || lang === "ur" ? "rtl" : "ltr"}>
      <Header countryCode={formData.country} />

      <main className="flex-1">
        <div className="mx-auto max-w-4xl space-y-4 px-4 py-6">
          <Link href="/prayer-times" className="inline-flex min-h-9 items-center gap-1.5 text-sm text-emerald-700 hover:text-emerald-800 print:hidden">
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />
            {pageText.prayerTimes}
          </Link>

          <div className="text-center">
            <h1 className="text-2xl font-bold text-emerald-900 print:text-lg">{t.timetable}</h1>
            <p className="text-sm text-gray-700">{[place, methodLabel(method, CALCULATION_METHODS[method]?.name ?? method, lang), `${pageText.asr.replace(":", "")}: ${pageText[asrJuristic]}`].filter(Boolean).join(" · ")}</p>
          </div>

          {error && <p className="rounded-lg bg-amber-50 px-3 py-1.5 text-center text-xs text-amber-800">{locationNote(error, place, lang)}</p>}

          <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
            <div className="flex rounded-lg bg-gray-100 p-1">
              {[false, true].map((value) => (
                <button key={String(value)} type="button" aria-pressed={ramadan === value} onClick={() => setRamadan(value)} className={cn("min-h-9 rounded-md px-4 text-sm font-medium", ramadan === value ? "bg-white text-emerald-800 shadow-sm" : "text-gray-700")}>
                  {value ? t.ramadan : t.thisMonth}
                </button>
              ))}
            </div>
            <Button type="button" variant="outline" className="min-h-11 gap-1.5" disabled={!rows} onClick={() => window.print()}>
              <Printer className="h-4 w-4" aria-hidden />
              {t.print}
            </Button>
          </div>

          <PrayerSettingsBar lang={lang} t={pageText} method={method} setMethod={setMethod} asrJuristic={asrJuristic} setAsrJuristic={setAsrJuristic} />

          <div className="flex items-center justify-center gap-3">
            {!ramadan && (
              <Button type="button" variant="outline" size="icon" className="h-11 w-11 print:hidden" aria-label={t.previous} onClick={() => setOffset((n) => n - 1)}>
                <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />
              </Button>
            )}
            <h2 className="min-w-48 text-center text-lg font-semibold text-emerald-900" aria-live="polite">{heading}</h2>
            {!ramadan && (
              <Button type="button" variant="outline" size="icon" className="h-11 w-11 print:hidden" aria-label={t.next} onClick={() => setOffset((n) => n + 1)}>
                <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
              </Button>
            )}
          </div>

          {!rows ? (
            <ListSkeleton rows={10} label={pageText.detectingLocation} />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-emerald-100 bg-white print:overflow-visible print:border-0" tabIndex={0} role="region" aria-label={t.timetable}>
              <table className="w-full text-center text-[11px] sm:text-sm print:text-[10px]">
                <thead className="bg-emerald-700 text-white print:bg-transparent print:text-black">
                  <tr>
                    {ramadan && <th scope="col" className="px-1 py-2 sm:px-2 print:py-1">{t.day}</th>}
                    <th scope="col" className="px-1.5 py-2 text-start sm:px-2 print:py-1">{t.date}</th>
                    {columns.map((column) => <th key={column} scope="col" className="px-0.5 py-2 sm:px-2 print:py-1">{label(column)}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ date, times }, i) => {
                    const isToday = date.toLocaleDateString("en-CA") === today;
                    return (
                      <tr key={date.getTime()} aria-current={isToday ? "date" : undefined} className={cn("break-inside-avoid border-t border-emerald-100", isToday ? "bg-amber-100 font-semibold" : date.getDay() === 5 && "bg-emerald-50")}>
                        {ramadan && <td className="px-1 py-1.5 sm:px-2 print:py-0.5">{number(i + 1)}</td>}
                        <th scope="row" className="px-1.5 py-1.5 text-start font-medium sm:whitespace-nowrap sm:px-2 print:whitespace-nowrap print:py-0.5">
                          {date.toLocaleDateString(locale, { day: "numeric", month: "short", weekday: "short" })}
                          <span className="block text-[10px] font-normal text-gray-600 print:inline print:ms-1">{hijri(date)}</span>
                        </th>
                        {columns.map((column) => <td key={column} className="whitespace-nowrap px-0.5 py-1.5 sm:px-2 print:py-0.5">{time(times, column)}</td>)}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <p className="text-center text-xs text-gray-600">{ramadan ? t.ramadanNote : t.note}</p>
        </div>
      </main>

      <Footer countryCode={formData.country} />
    </div>
  );
}
