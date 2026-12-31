"use client";

import { useState } from "react";
import { CalendarClock } from "lucide-react";
import { useToday } from "@/hooks/use-today";
import { DAILY_LOCALES } from "@/lib/daily-report-texts";
import { getLocalDateStr } from "@/lib/date-utils";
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
    // Some phones read the file a moment after the click.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

/** Puts next year's zakat day in the visitor's own calendar. Nothing is kept or sent by us. */
export function ZakatReminder({ lang, country, paidOn }: { lang: TransLang; country: string; paidOn?: string }) {
  const t = TOOL_TEXTS[lang];
  const today = useToday();
  // The day zakat was worked out or paid: the visitor knows it better than the record does.
  const [chosen, setChosen] = useState("");
  if (!today) return null;

  const now = new Date(`${today}T12:00:00`);
  const from = chosen || (paidOn ? getLocalDateStr(new Date(paidOn)) : today);
  const due = nextZakatDate(new Date(`${from}T12:00:00`), now, country);
  const link = "inline-flex min-h-11 items-center rounded-lg border border-emerald-300 bg-white px-4 text-sm font-medium text-emerald-800 hover:bg-emerald-50";

  return (
    <section aria-label={t.remind} className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 print:hidden">
      <p className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
        <CalendarClock className="h-4 w-4" aria-hidden />
        {t.remind}
      </p>
      <label className="mt-2 flex flex-wrap items-center gap-2 text-sm text-gray-700">
        {t.countedFrom}
        <input type="date" value={from} max={today} onChange={(e) => setChosen(e.target.value)} className="min-h-11 rounded-lg border border-gray-300 bg-white px-3" />
      </label>
      <p className="mt-2 text-sm text-gray-700">
        {t.remindText}: <strong>{due.toLocaleDateString(DAILY_LOCALES[lang], { day: "numeric", month: "long", year: "numeric" })}</strong>
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <a className={link} href={googleCalendarUrl(t.eventTitle, due)} target="_blank" rel="noopener noreferrer">{t.google}</a>
        <button type="button" className={link} onClick={() => download(calendarFile(t.eventTitle, due), "zakat.ics")}>{t.otherCalendar}</button>
      </div>
    </section>
  );
}
