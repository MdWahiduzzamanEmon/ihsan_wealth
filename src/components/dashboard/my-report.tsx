"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Calculator, ClipboardCheck, Hash, Heart, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/custom/loading-skeleton";
import type { SalatRecord } from "@/hooks/use-salat-tracker";
import type { TasbihSession } from "@/hooks/use-tasbih-history";
import type { ZakatPayment, ZakatRecord } from "@/hooks/use-zakat-records";
import type { SadaqahRecord } from "@/components/sadaqah/sadaqah-form";
import { formatCurrency } from "@/lib/format";
import type { TransLang } from "@/lib/islamic-content";
import { countOf, PERIODS, periodRanges, sadaqahReport, salatReport, tasbihReport, type Period, type SalatReport } from "@/lib/report";
import { ACTION_TEXTS } from "@/lib/action-texts";
import { DHIKR_PRESETS } from "@/lib/tasbih-data";
import { fill, REPORT_TEXTS } from "@/lib/report-texts";
import { SADAQAH_CATEGORY_LABELS } from "@/lib/sadaqah-texts";
import { SALAT_TRACKER_TEXTS } from "@/lib/salat-tracker-texts";
import { cn } from "@/lib/utils";

/** From no prayer to all five. */
const DAY_SHADES = ["bg-gray-100", "bg-emerald-100", "bg-emerald-200", "bg-emerald-400", "bg-emerald-600", "bg-emerald-800"];

const PARTS = [
  { key: "onTime", color: "bg-emerald-600" },
  { key: "late", color: "bg-amber-500" },
  { key: "missed", color: "bg-red-500" },
  { key: "unmarked", color: "bg-gray-200" },
] as const;

function Panel({ title, icon: Icon, className, children }: { title: string; icon: typeof Heart; className?: string; children: React.ReactNode }) {
  return (
    <Card className={cn("break-inside-avoid", className)}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base text-emerald-800">
          <Icon className="h-4 w-4" aria-hidden />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">{children}</CardContent>
    </Card>
  );
}

function Empty({ text, href, action }: { text: string; href: string; action: string }) {
  return (
    <div className="space-y-3 py-4 text-center">
      <p className="text-sm text-gray-600">{text}</p>
      <Button nativeButton={false} render={<Link href={href} />} size="sm" className="bg-emerald-700 hover:bg-emerald-800 print:hidden">{action}</Button>
    </div>
  );
}

function Failed({ lang }: { lang: TransLang }) {
  return <p role="alert" className="py-4 text-center text-sm text-red-700">{ACTION_TEXTS[lang].loadFailed}</p>;
}

function Prayers({ report, lang }: { report: SalatReport; lang: TransLang }) {
  const t = REPORT_TEXTS[lang];
  const names = SALAT_TRACKER_TEXTS[lang];
  const percent = Math.round((report.prayed / report.expected) * 100);
  const summary = fill(t.prayed, { n: report.prayed, m: report.expected });
  return (
    <>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-4xl font-bold text-emerald-800">{percent}%</span>
        <span className="text-sm text-gray-700">{summary}</span>
        <span className="text-sm text-gray-600">{fill(t.jamaah, { n: report.jamaah })}</span>
      </div>
      {report.strongest && report.weakest && (
        <p className="flex flex-wrap gap-2 text-sm">
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-800">{fill(t.strongest, { p: names[report.strongest] })}</span>
          <span className="rounded-full bg-amber-50 px-3 py-1 text-amber-800">{fill(t.weakest, { p: names[report.weakest] })}</span>
        </p>
      )}

      <ul className="space-y-3">
        {report.prayers.map((count) => (
          <li key={count.prayer} className="space-y-1">
            <div className="flex flex-wrap justify-between gap-x-3 text-sm">
              <span className="font-medium text-gray-900">{names[count.prayer]}</span>
              <span className="text-xs text-gray-600">
                {PARTS.filter((p) => count[p.key] > 0).map((p) => `${count[p.key]} ${t[p.key]}`).join(" · ")}
              </span>
            </div>
            <div className="flex h-2.5 overflow-hidden rounded-full bg-gray-100 print:[print-color-adjust:exact]" aria-hidden>
              {PARTS.map((p) => (
                <span key={p.key} className={p.color} style={{ width: `${(count[p.key] / (countOf(count) || 1)) * 100}%` }} />
              ))}
            </div>
          </li>
        ))}
      </ul>
      <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-600" aria-hidden>
        {PARTS.map((p) => (
          <span key={p.key} className="flex items-center gap-1.5">
            <span className={cn("h-2.5 w-2.5 rounded-full", p.color)} />
            {t[p.key]}
          </span>
        ))}
      </p>

      <div>
        <div className="flex flex-wrap gap-1" role="img" aria-label={summary}>
          {report.days.map((d) => (
            <span key={d.date} title={`${d.date}: ${d.prayed}/5`} className={cn("rounded-[3px] print:[print-color-adjust:exact]", report.days.length > 62 ? "h-3 w-3" : "h-6 w-6", DAY_SHADES[d.prayed])} />
          ))}
        </div>
        <p className="mt-2 text-xs text-gray-600">{t.daysHint}</p>
      </div>
    </>
  );
}

interface MyReportProps {
  lang: TransLang;
  currency: string;
  salat: SalatRecord[];
  sadaqah: SadaqahRecord[];
  tasbih: TasbihSession[];
  zakat: ZakatRecord[];
  fetchPayments: (recordId: string) => Promise<ZakatPayment[]>;
  /** Which of the above could not be read: said so, and not shown as nothing. */
  failed: { salat: boolean; sadaqah: boolean; tasbih: boolean; zakat: boolean };
}

export function MyReport({ lang, currency, salat, sadaqah, tasbih, zakat, fetchPayments, failed }: MyReportProps) {
  const t = REPORT_TEXTS[lang];
  const [period, setPeriod] = useState<Period>("month");
  const { current, previous } = periodRanges(period);
  const prayers = salatReport(salat, current);
  const giving = sadaqahReport(sadaqah, current, previous);
  const dhikr = tasbihReport(tasbih, current);

  const year = new Date().getFullYear();
  const record = zakat.find((r) => r.year === year);
  const recordId = record?.id;
  const [payments, setPayments] = useState<{ id: string; sum: number } | null>(null);
  useEffect(() => {
    if (!recordId) return;
    let live = true;
    fetchPayments(recordId).then((list) => {
      if (live) setPayments({ id: recordId, sum: list.reduce((sum, p) => sum + Number(p.amount), 0) });
    });
    return () => {
      live = false;
    };
  }, [recordId, fetchPayments]);

  const due = record?.zakat_amount ?? 0;
  const paid = record ? (record.is_paid ? due : payments?.id === record.id ? Math.min(payments.sum, due) : null) : null;
  const change = giving.total - giving.before;
  const money = (amount: number, code = giving.currency || currency) => formatCurrency(amount, code);

  return (
    <section aria-labelledby="report-title" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="report-title" className="text-xl font-bold text-emerald-900">{t.title}</h2>
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <div className="flex rounded-lg bg-gray-100 p-1">
            {PERIODS.map((p) => (
              <button key={p} type="button" aria-pressed={p === period} onClick={() => setPeriod(p)} className={cn("min-h-9 rounded-md px-3 text-sm font-medium", p === period ? "bg-white text-emerald-800 shadow-sm" : "text-gray-600")}>
                {t.periods[p]}
              </button>
            ))}
          </div>
          <Button type="button" variant="outline" size="sm" className="min-h-9 gap-1.5" onClick={() => window.print()}>
            <Printer className="h-4 w-4" aria-hidden />
            {t.print}
          </Button>
        </div>
      </div>
      <p className="hidden text-sm print:block">{current.from} – {current.to}</p>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title={t.salat} icon={ClipboardCheck} className="lg:col-span-3">
          {failed.salat ? <Failed lang={lang} /> : prayers ? <Prayers report={prayers} lang={lang} /> : <Empty text={t.noSalat} href="/salat-tracker" action={SALAT_TRACKER_TEXTS[lang].pageTitle} />}
        </Panel>

        <Panel title={fill(t.zakat, { year })} icon={Calculator}>
          {failed.zakat ? (
            <Failed lang={lang} />
          ) : !record ? (
            <Empty text={t.noZakat} href="/calculator" action={t.calculate} />
          ) : paid === null ? (
            <Skeleton className="h-24 w-full" />
          ) : (
            <>
              <dl className="space-y-1 text-sm">
                {[[t.due, due], [t.paid, paid], [t.left, Math.max(0, due - paid)]].map(([label, amount]) => (
                  <div key={label} className="flex justify-between gap-3">
                    <dt className="text-gray-600">{label}</dt>
                    <dd className="font-semibold text-gray-900">{money(Number(amount), record.currency)}</dd>
                  </div>
                ))}
              </dl>
              <div className="h-2.5 overflow-hidden rounded-full bg-gray-100" aria-hidden>
                <div className="h-full bg-emerald-600" style={{ width: `${due > 0 ? (paid / due) * 100 : 100}%` }} />
              </div>
              {due > 0 && paid >= due && <p className="text-sm text-emerald-800">{t.allPaid}</p>}
            </>
          )}
        </Panel>

        <Panel title={t.sadaqah} icon={Heart}>
          {failed.sadaqah ? (
            <Failed lang={lang} />
          ) : giving.count === 0 ? (
            <Empty text={t.noSadaqah} href="/sadaqah" action={t.sadaqah} />
          ) : (
            <>
              <div>
                <p className="text-3xl font-bold text-rose-800">{money(giving.total)}</p>
                <p className="text-sm text-gray-600">
                  {fill(t.gifts, { n: giving.count })}
                  {giving.others.map(([code, amount]) => ` · ${money(amount, code)}`)}
                </p>
                <p className="text-sm text-gray-700">{change === 0 ? t.same : fill(change > 0 ? t.more : t.less, { x: money(Math.abs(change)) })}</p>
              </div>
              <ul className="space-y-2">
                {giving.categories.map(([name, amount]) => (
                  <li key={name} className="space-y-1">
                    <div className="flex justify-between gap-3 text-sm">
                      <span className="text-gray-700">{SADAQAH_CATEGORY_LABELS[lang][name as keyof (typeof SADAQAH_CATEGORY_LABELS)[TransLang]] ?? name}</span>
                      <span className="font-medium text-gray-900">{money(amount)}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-gray-100" aria-hidden>
                      <div className="h-full bg-rose-500" style={{ width: `${(amount / giving.total) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Panel>

        <Panel title={t.dhikr} icon={Hash}>
          {failed.tasbih ? (
            <Failed lang={lang} />
          ) : dhikr.total === 0 ? (
            <Empty text={t.noDhikr} href="/tasbih" action={t.dhikr} />
          ) : (
            <>
              <div>
                <p className="text-3xl font-bold text-violet-800">{dhikr.total.toLocaleString()}</p>
                <p className="text-sm text-gray-600">{fill(t.dhikrDays, { n: dhikr.days })}</p>
              </div>
              <ul className="space-y-1 text-sm">
                {dhikr.top.map(([name, count]) => (
                  <li key={name} className="flex justify-between gap-3">
                    <span className="truncate text-gray-700">{DHIKR_PRESETS.find((d) => d.id === name)?.transliteration ?? name}</span>
                    <span className="font-medium text-gray-900">{count.toLocaleString()}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Panel>
      </div>
    </section>
  );
}
