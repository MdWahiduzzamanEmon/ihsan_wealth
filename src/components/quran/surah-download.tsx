"use client";

import { CircleCheck, Download } from "lucide-react";
import { useQuranOffline } from "@/hooks/use-quran-offline";
import { keepSurahs, removeSurah, surahKilobytes } from "@/lib/quran-offline";
import { OFFLINE_TEXTS } from "@/lib/quran-offline-texts";
import type { TransLang } from "@/lib/islamic-content";
import { DeleteButton, OFFLINE_BUTTON, OfflineProgress, sizeText, useKeepFocus } from "@/components/quran/offline-parts";

/** Saving one surah, on its own page. */
export function SurahDownload({ reciterId, surah, lang }: { reciterId: number; surah: number; lang: TransLang }) {
  const t = OFFLINE_TEXTS[lang];
  const { job, failed, kept } = useQuranOffline(reciterId, lang);
  const saving = job?.reciterId === reciterId && job.surah === surah;
  const box = useKeepFocus(saving ? "saving" : kept?.has(surah) ? "saved" : "idle");
  // Its place is held while what is saved is being read.
  if (!kept) return <div className="mt-3 min-h-11" />;

  return (
    <div {...box} className="mt-3 flex min-h-11 flex-col items-center gap-2">
      {job && saving ? (
        <OfflineProgress job={job} lang={lang} />
      ) : kept.has(surah) ? (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800" role="status">
            <CircleCheck className="h-4 w-4" aria-hidden />
            {t.kept}
          </p>
          <DeleteButton label={t.remove} confirm={t.confirm} onDelete={() => void removeSurah(reciterId, surah)} />
        </div>
      ) : (
        <button type="button" className={OFFLINE_BUTTON} disabled={job !== null} onClick={() => void keepSurahs(reciterId, [surah], lang)}>
          <Download className="h-4 w-4" aria-hidden />
          {t.keep} · {sizeText(lang, surahKilobytes(reciterId, surah))}
        </button>
      )}
      {failed && (
        <p className="text-xs text-red-700" role="alert">
          {failed === "space" ? t.noSpace : t.failed}
        </p>
      )}
    </div>
  );
}
