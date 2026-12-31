"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Check, ChevronLeft, ChevronRight, ClipboardList, Download, Loader2 } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/custom/loading-skeleton";
import { NumberField } from "@/components/ui/custom/number-field";
import { DaySheet, MonthSheet } from "@/components/daily-report/sheets";
import { SignInRequired } from "@/components/auth/sign-in-required";
import { useDailyReport } from "@/hooks/use-daily-report";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useSadaqahRecords } from "@/hooks/use-sadaqah-records";
import { useSalatTracker } from "@/hooks/use-salat-tracker";
import { useTasbihHistory } from "@/hooks/use-tasbih-history";
import { useToday } from "@/hooks/use-today";
import { ACTION_TEXTS } from "@/lib/action-texts";
import { DAILY_FIELDS, EMPTY_DAY, fromTrackers, NOTE_MAX, type DailyKey, type DayValues } from "@/lib/daily-report";
import { NAMES_KEY } from "@/lib/daily-report-sync";
import { DAILY_LOCALES, dailyNumber, DAILY_TEXTS } from "@/lib/daily-report-texts";
import { getLocalDateStr } from "@/lib/date-utils";
import { gregorianToHijri, getHijriAdjustment, getHijriMonthName } from "@/lib/hijri-utils";
import { downloadElementPdf } from "@/lib/image-pdf";
import { getLangFromCountry, type TransLang } from "@/lib/islamic-content";
import { userProfile } from "@/lib/user-profile";
import { cn } from "@/lib/utils";
import { DEFAULT_FORM_DATA, type ZakatFormData } from "@/types/zakat";

const atNoon = (date: string) => new Date(`${date}T12:00:00`);
const shift = (date: string, days: number, months = 0) => {
  const d = atNoon(date);
  if (months) d.setMonth(d.getMonth() + months, 1);
  d.setDate(d.getDate() + days);
  return getLocalDateStr(d);
};

export default function DailyReportPage() {
  const [formData] = useLocalStorage<ZakatFormData>("zakat-calculator-data", DEFAULT_FORM_DATA);
  const lang = getLangFromCountry(formData.country) as TransLang;
  const t = DAILY_TEXTS[lang];
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const { entries, save, state } = useDailyReport();
  const salat = useSalatTracker(formData.country);
  const tasbih = useTasbihHistory();
  const sadaqah = useSadaqahRecords();
  // One name for each person who uses this device, so that it never prints on another's report.
  const [names, setNames] = useLocalStorage<Record<string, string>>(NAMES_KEY, {});
  const [tab, setTab] = useState<"day" | "month">("day");
  const [date, setDate] = useState(() => getLocalDateStr());
  const [printing, setPrinting] = useState(false);
  const [pdfFailed, setPdfFailed] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);

  // Empty until the page is in the browser: the day it was built on must not become the date box's limit.
  const clientToday = useToday();
  const today = clientToday || getLocalDateStr();
  const who = user?.id ?? "guest";
  const name = names[who] ?? userProfile(user).name;
  const reading = salat.isLoading || tasbih.isLoading || sadaqah.isLoading;
  const unread = salat.loadFailed || tasbih.failed || sadaqah.failed;
  const entry = entries?.[date] ?? EMPTY_DAY;
  const month = date.slice(0, 7);
  const year = Number(month.slice(0, 4));
  const monthIndex = Number(month.slice(5));

  const auto = (day: string) => fromTrackers(day, salat.records, tasbih.sessions, sadaqah.records, formData.currency);
  const valuesOf = (day: string): DayValues => ({ ...auto(day), ...entries?.[day]?.values });
  const fromApp = auto(date);
  const values = valuesOf(date);

  const monthDays = Array.from({ length: new Date(year, monthIndex, 0).getDate() }, (_, i) => {
    const day = `${month}-${String(i + 1).padStart(2, "0")}`;
    return { date: day, values: day > today ? {} : valuesOf(day) };
  });

  const number = dailyNumber(lang);
  const hijri = gregorianToHijri(atNoon(date), getHijriAdjustment(formData.country));
  const dayHeading = `${atNoon(date).toLocaleDateString(DAILY_LOCALES[lang], { weekday: "long", day: "numeric", month: "long", year: "numeric" })} · ${number(hijri.day)} ${getHijriMonthName(hijri.month)[lang === "ar" ? "arabic" : lang === "bn" ? "bangla" : "english"]} ${number(hijri.year)}`;
  const monthHeading = atNoon(`${month}-01`).toLocaleDateString(DAILY_LOCALES[lang], { month: "long", year: "numeric" });

  /** A typed figure replaces the tracker's; an emptied box goes back to it. */
  const setValue = (key: DailyKey, value: number | undefined) => {
    save(date, (current) => {
      const next: DayValues = { ...current.values, [key]: value };
      if (value === undefined) delete next[key];
      return { values: next };
    });
  };

  const download = async () => {
    // The page to be drawn is mounted only for the time it takes.
    flushSync(() => {
      setPrinting(true);
      setPdfFailed(false);
    });
    try {
      if (sheet.current) await downloadElementPdf(sheet.current, `daily-report-${tab === "day" ? date : month}.pdf`);
    } catch (error) {
      console.error("Could not make the PDF:", error);
      setPdfFailed(true);
    } finally {
      setPrinting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-emerald-50/30 via-white to-amber-50/20">
      <Header countryCode={formData.country} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6" dir={lang === "ar" || lang === "ur" ? "rtl" : "ltr"}>
        <h1 className="text-2xl font-bold text-emerald-900">{t.title}</h1>
        <p className="mt-1 text-sm text-gray-600">{t.subtitle}</p>

        {authLoading ? (
          <Skeleton className="mt-5 h-96 w-full rounded-xl" />
        ) : !isAuthenticated ? (
          <div className="mt-5">
            <SignInRequired icon={ClipboardList} title={t.signInTitle} text={t.signInText} action={t.signIn} />
          </div>
        ) : (
          <>
            <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
              <div className="flex rounded-lg bg-gray-100 p-1">
                {(["day", "month"] as const).map((key) => (
                  <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)} className={cn("min-h-11 rounded-md px-4 text-sm font-medium", tab === key ? "bg-white text-emerald-800 shadow-sm" : "text-gray-600")}>
                    {key === "day" ? t.dayTab : t.monthTab}
                  </button>
                ))}
              </div>
              <label className="text-sm text-gray-700">
                {t.name}
                <input type="text" value={name} maxLength={60} autoComplete="name" onChange={(e) => setNames((all) => ({ ...all, [who]: e.target.value }))} className="ms-2 h-11 w-48 rounded-lg border border-gray-300 bg-white px-3" />
              </label>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Button type="button" variant="outline" size="icon" className="h-11 w-11" aria-label={t.previous} onClick={() => setDate(tab === "day" ? shift(date, -1) : shift(date, 0, -1))}>
                <ChevronLeft className="h-5 w-5 rtl:rotate-180" aria-hidden />
              </Button>
              {tab === "day" ? (
                <input type="date" aria-label={t.date} value={date} max={clientToday || undefined} onChange={(e) => e.target.value && setDate(e.target.value > today ? today : e.target.value)} className="h-11 rounded-lg border border-gray-300 bg-white px-3" />
              ) : (
                <span className="min-w-40 text-center font-semibold">{monthHeading}</span>
              )}
              <Button type="button" variant="outline" size="icon" className="h-11 w-11" aria-label={t.next} disabled={tab === "day" ? date >= today : month >= today.slice(0, 7)} onClick={() => setDate(tab === "day" ? shift(date, 1) : [shift(date, 0, 1), today].sort()[0])}>
                <ChevronRight className="h-5 w-5 rtl:rotate-180" aria-hidden />
              </Button>
              <Button type="button" className="ms-auto h-11 gap-2 bg-emerald-700 hover:bg-emerald-800" disabled={!entries || reading || printing} aria-busy={printing} onClick={download}>
                {printing ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Download className="h-4 w-4" aria-hidden />}
                {printing ? t.preparing : t.download}
              </Button>
            </div>

            {(unread || pdfFailed) && (
              <p role="alert" className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
                {unread ? ACTION_TEXTS[lang].loadFailed : t.pdfFailed}
              </p>
            )}

            {!entries ? (
              <Skeleton className="mt-5 h-96 w-full rounded-xl" />
            ) : tab === "day" ? (
              <section aria-label={dayHeading} className="mt-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-gray-800">{dayHeading}</p>
                  <p role="status" className="text-xs text-gray-600">
                    {state === "saving" ? t.saving : state === "account" ? t.savedAccount : state === "device" ? t.savedDevice : ""}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {DAILY_FIELDS.map((f) => {
                    const id = `daily-${f.key}`;
                    const tracked = entry.values[f.key] === undefined && fromApp[f.key] !== undefined;
                    return (
                      <div key={f.key} className="flex flex-col justify-between gap-2 rounded-xl border border-gray-200 bg-white p-3">
                        <label htmlFor={id} className="text-sm font-medium text-gray-800">{t.fields[f.key][0]}</label>
                        {f.kind === "check" ? (
                          <button id={id} type="button" aria-pressed={Boolean(values[f.key])} onClick={() => setValue(f.key, values[f.key] ? 0 : 1)} className={cn("flex h-11 items-center justify-center rounded-lg border", values[f.key] ? "border-emerald-700 bg-emerald-700 text-white" : "border-gray-300 text-gray-500")}>
                            <Check className="h-5 w-5" aria-hidden />
                          </button>
                        ) : (
                          // A new box for each day, so that nothing half typed follows to the next.
                          <NumberField key={`${date}-${f.key}`} id={id} value={values[f.key]} max={f.max} onChange={(value) => setValue(f.key, value)} placeholder="—" className="h-11 border-gray-300 bg-white text-lg font-semibold text-gray-900 md:text-lg" />
                        )}
                        <span className="min-h-4 text-[11px] text-emerald-800">{tracked ? t.fromApp : ""}</span>
                      </div>
                    );
                  })}
                </div>
                <label className="block text-sm font-medium text-gray-800">
                  {t.note}
                  <textarea value={entry.note} maxLength={NOTE_MAX} rows={4} placeholder={t.notePlaceholder} onChange={(e) => save(date, () => ({ note: e.target.value }))} className="mt-2 w-full rounded-xl border border-gray-300 bg-white p-3 text-sm font-normal" />
                </label>
              </section>
            ) : (
              <div className="mt-5 overflow-x-auto rounded-xl border border-gray-200" tabIndex={0} role="region" aria-label={monthHeading}>
                <div className="min-w-[860px]">
                  <MonthSheet lang={lang} name={name} heading={monthHeading} days={monthDays} onPick={(day) => { if (day <= today) { setDate(day); setTab("day"); } }} />
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {printing && (
        <div className="fixed -left-[9999px] top-0" aria-hidden>
          <div ref={sheet} style={{ width: tab === "day" ? 794 : 1123 }}>
            {tab === "day" ? (
              <DaySheet lang={lang} name={name} heading={dayHeading} values={values} note={entry.note} />
            ) : (
              <MonthSheet lang={lang} name={name} heading={monthHeading} days={monthDays} />
            )}
          </div>
        </div>
      )}
      <Footer countryCode={formData.country} />
    </div>
  );
}
