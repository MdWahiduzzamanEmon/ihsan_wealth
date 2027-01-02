"use client";

import { useState } from "react";
import { Download, WifiOff } from "lucide-react";
import { useQuranPlayer } from "@/components/quran/quran-player-provider";
import { useQuranOffline } from "@/hooks/use-quran-offline";
import { keepSurahs, removeReciter, surahKilobytes } from "@/lib/quran-offline";
import { OFFLINE_TEXTS } from "@/lib/quran-offline-texts";
import { dailyNumber } from "@/lib/daily-report-texts";
import { RECITERS, reciterName } from "@/lib/quran-config";
import { SURAHS } from "@/lib/surah-names";
import type { TransLang } from "@/lib/islamic-content";
import { DeleteButton, OFFLINE_BUTTON, OfflineProgress, sizeText, useKeepFocus } from "@/components/quran/offline-parts";

const ALL_SURAHS = SURAHS.map((_, index) => index + 1);

/** Saving the whole Quran, and what is saved so far. */
export function OfflineLibrary({ lang }: { lang: TransLang }) {
  const t = OFFLINE_TEXTS[lang];
  const { reciter, setReciter } = useQuranPlayer();
  const { job, failed, kept, stored } = useQuranOffline(reciter.id, lang);
  const box = useKeepFocus(job ? "saving" : stored ? "stored" : "empty");
  // Coming back to the page while a download runs, it is already unfolded.
  const [expanded, setExpanded] = useState(job !== null);
  if (!kept) return null;

  const left = ALL_SURAHS.filter((surah) => !kept.has(surah)).reduce((sum, surah) => sum + surahKilobytes(reciter.id, surah), 0);
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent);

  return (
    <details className="mx-auto mb-4 max-w-md rounded-xl border border-emerald-200 bg-white" open={expanded} onToggle={(e) => setExpanded(e.currentTarget.open)}>
      <summary className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-emerald-900 focus-visible:outline-2 focus-visible:outline-emerald-700">
        <WifiOff className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden />
        <span className="flex-1">{t.title}</span>
        {kept.size > 0 && <span className="text-xs font-medium text-emerald-700">{dailyNumber(lang)(kept.size)} {t.savedCount}</span>}
      </summary>

      <div {...box} className="space-y-3 border-t border-emerald-100 px-4 py-3 text-center">
        <p className="text-xs text-gray-600">{t.about}</p>
        <label className="flex items-center justify-center gap-2 text-xs font-medium text-emerald-900">
          {t.reciter}
          <select className="min-h-9 rounded-lg border border-emerald-200 bg-white px-2" value={reciter.id} disabled={job !== null} onChange={(e) => setReciter(Number(e.target.value))}>
            {RECITERS.map((r) => (
              <option key={r.id} value={r.id}>{reciterName(r, lang)}</option>
            ))}
          </select>
        </label>

        {job ? (
          <OfflineProgress job={job} lang={lang} />
        ) : (
          kept.size < ALL_SURAHS.length && (
            <button type="button" className={OFFLINE_BUTTON} onClick={() => void keepSurahs(reciter.id, ALL_SURAHS, lang)}>
              <Download className="h-4 w-4" aria-hidden />
              {t.keepAll} · {sizeText(lang, left)}
            </button>
          )
        )}
        {failed && (
          <p className="text-xs text-red-700" role="alert">
            {failed === "space" ? t.noSpace : t.failed}
          </p>
        )}
        <p className="text-xs text-gray-600">{t.wifi}</p>
        {ios && <p className="text-xs text-amber-800">{t.ios}</p>}
        {stored && !job && <DeleteButton label={t.removeAll} confirm={t.confirm} onDelete={() => void removeReciter(reciter.id)} />}
      </div>
    </details>
  );
}
