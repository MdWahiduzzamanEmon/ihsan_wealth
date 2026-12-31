"use client";

import { CalendarClock } from "lucide-react";
import { useToday } from "@/hooks/use-today";
import { DAILY_LOCALES } from "@/lib/daily-report-texts";
import type { TransLang } from "@/lib/islamic-content";
import { TOOL_TEXTS } from "@/lib/tool-texts";
import { calendarFile, googleCalendarUrl, nextZakatDate } from "@/lib/zakat-reminder";

function download(content: string, name: string) {
  const url = URL.createObjectURL(new Blob([content], { type: "text/calendar;charset=utf-8" }));
  try {
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
  } finally {
    // After the click has been handled.
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
}

/** Puts next year's zakat day in the visitor's own calendar. Nothing is kept or sent by us. */
export function ZakatReminder({ lang, country, paidOn }: { lang: TransLang; country: string; paidOn?: string }) {
  const t = TOOL_TEXTS[lang];
  const today = useToday();
  if (!today) return null;

  const now = new Date(`${today}T12:00:00`);
  const due = nextZakatDate(paidOn ? new Date(paidOn) : now, now, country);
  const link = "inline-flex min-h-11 items-center rounded-lg border border-emerald-300 bg-white px-4 text-sm font-medium text-emerald-800 hover:bg-emerald-50";

  return (
    <section aria-label={t.remind} className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 print:hidden">
      <p className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
        <CalendarClock className="h-4 w-4" aria-hidden />
        {t.remind}
      </p>
      <p className="mt-1 text-sm text-gray-700">
        {t.remindText}: <strong>{due.toLocaleDateString(DAILY_LOCALES[lang], { day: "numeric", month: "long", year: "numeric" })}</strong>
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <a className={link} href={googleCalendarUrl(t.eventTitle, due)} target="_blank" rel="noopener noreferrer">{t.google}</a>
        <button type="button" className={link} onClick={() => download(calendarFile(t.eventTitle, due), "zakat.ics")}>{t.otherCalendar}</button>
      </div>
    </section>
  );
}
