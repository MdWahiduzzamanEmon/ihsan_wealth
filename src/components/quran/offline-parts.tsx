"use client";

import { useEffect, useRef, useState } from "react";
import { Trash2, X } from "lucide-react";
import { dailyNumber } from "@/lib/daily-report-texts";
import { OFFLINE_TEXTS } from "@/lib/quran-offline-texts";
import { stopKeeping, type OfflineState } from "@/lib/quran-offline";
import type { TransLang } from "@/lib/islamic-content";

export const OFFLINE_BUTTON =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 hover:border-emerald-500 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-emerald-700";

/** A size in the reader's own digits. */
export function sizeText(lang: TransLang, kilobytes: number) {
  const number = dailyNumber(lang);
  return kilobytes >= 1_000_000 ? `${number(Math.round(kilobytes / 100_000) / 10)} ${lang === "bn" ? "জিবি" : "GB"}` : `${number(Math.max(1, Math.round(kilobytes / 1000)))} ${lang === "bn" ? "এমবি" : "MB"}`;
}

/** How far the download has got, and the button that stops it. */
export function OfflineProgress({ job, lang }: { job: NonNullable<OfflineState["job"]>; lang: TransLang }) {
  const t = OFFLINE_TEXTS[lang];
  const number = dailyNumber(lang);
  const percent = job.total ? Math.min(99, Math.round((job.bytes / job.total) * 100)) : 0;
  const label = `${t.downloading} ${number(job.surah)}${job.count > 1 ? ` (${number(job.done + 1)}/${number(job.count)})` : ""}`;
  return (
    <div className="mx-auto flex w-full max-w-sm items-center gap-3">
      <div className="min-w-0 flex-1 text-start">
        <p className="truncate text-xs font-medium text-emerald-900" role="status">{label}</p>
        <div className="mt-1 h-2 overflow-hidden rounded-full bg-emerald-100" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
          <div className="h-full bg-emerald-600 transition-all motion-reduce:transition-none" style={{ width: `${percent}%` }} />
        </div>
        <p className="mt-1 text-[11px] tabular-nums text-gray-600">
          {number(percent)}% · {sizeText(lang, job.bytes / 1000)} / {sizeText(lang, job.total / 1000)}
        </p>
      </div>
      <button type="button" onClick={stopKeeping} className={OFFLINE_BUTTON}>
        <X className="h-4 w-4" aria-hidden />
        {t.stop}
      </button>
    </div>
  );
}

/** When the pressed button gives way to another, focus stays here rather than falling off the page. */
export function useKeepFocus(mode: string) {
  const ref = useRef<HTMLDivElement>(null);
  const used = useRef(false);
  useEffect(() => {
    if (used.current && (!document.activeElement || document.activeElement === document.body)) ref.current?.focus({ preventScroll: true });
  }, [mode]);
  return {
    ref,
    tabIndex: -1,
    onClickCapture: () => {
      used.current = true;
    },
  };
}

/** Deleting takes a second press, so a slip of the thumb costs nothing. */
export function DeleteButton({ label, confirm, onDelete }: { label: string; confirm: string; onDelete: () => void }) {
  const [armed, setArmed] = useState(false);
  // Not left armed: a phone's browser may never give the button the focus that blurring would end.
  useEffect(() => {
    if (!armed) return;
    const timer = setTimeout(() => setArmed(false), 6000);
    return () => clearTimeout(timer);
  }, [armed]);
  return (
    <button
      type="button"
      onClick={() => {
        setArmed(!armed);
        if (armed) onDelete();
      }}
      onBlur={() => setArmed(false)}
      className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-700"
    >
      <Trash2 className="h-4 w-4" aria-hidden />
      <span aria-live="polite">{armed ? confirm : label}</span>
    </button>
  );
}
