"use client";

import { toAsciiDigits } from "@/lib/parse-number";
import { fold } from "@/lib/search-fold";
import { useState, useMemo } from "react";
import Link from "next/link";
import { Bookmark, BookOpenText, Headphones, Search } from "lucide-react";
import { useChapters } from "@/hooks/use-quran";
import { useQuranBookmark, useQuranListening } from "@/hooks/use-quran-bookmark";
import { useQuranPlayer } from "@/components/quran/quran-player-provider";
import { SURAHS, surahMeaning, surahName } from "@/lib/surah-names";
import { dailyNumber } from "@/lib/daily-report-texts";
import { TOOL_TEXTS } from "@/lib/tool-texts";
import { SurahCard } from "@/components/quran/surah-card";
import { OfflineLibrary } from "@/components/quran/offline-library";
import { useQuranOffline } from "@/hooks/use-quran-offline";
import { QURAN_TEXTS } from "@/lib/quran-config";
import { getLangFromCountry, type TransLang } from "@/lib/islamic-content";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { DEFAULT_FORM_DATA, type ZakatFormData } from "@/types/zakat";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CardGridSkeleton } from "@/components/ui/custom/loading-skeleton";

export default function QuranPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const { chapters, loading } = useChapters();
  const [formData] = useLocalStorage<ZakatFormData>("zakat-calculator-data", DEFAULT_FORM_DATA);
  const lang = getLangFromCountry(formData.country) as TransLang;
  const t = QURAN_TEXTS[lang];
  const isRtl = lang === "ar" || lang === "ur";
  const [bookmark] = useQuranBookmark();
  const [listened] = useQuranListening();
  const player = useQuranPlayer();
  const { kept } = useQuranOffline(player.reciter.id, lang);
  const tools = TOOL_TEXTS[lang];

  const filteredChapters = useMemo(() => {
    if (!searchQuery.trim()) return chapters;
    const q = fold(searchQuery.trim());
    return chapters.filter(
      (ch) =>
        fold(ch.name_simple).includes(q) ||
        fold(surahName(ch.id, lang)).includes(q) ||
        fold(surahMeaning(ch.id, lang)).includes(q) ||
        ch.name_arabic.includes(searchQuery) ||
        fold(ch.translated_name?.name ?? "").includes(q) ||
        String(ch.id) === toAsciiDigits(q)
    );
  }, [chapters, searchQuery, lang]);

  return (
    <div
      className="flex min-h-screen flex-col bg-gradient-to-b from-emerald-50/30 via-white to-amber-50/20"
      dir={isRtl ? "rtl" : "ltr"}
    >
      <Header countryCode={formData.country} />

      <main className="flex-1">
        <div className="mx-auto max-w-5xl px-4 py-6">
          {/* Hero */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 shadow-lg shadow-emerald-200 mb-3">
              <BookOpenText className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-emerald-900 mb-1">{t.pageTitle}</h1>
            <p className="font-arabic text-lg text-amber-700 mb-1.5" dir="rtl">
              القرآن الكريم
            </p>
            <p className="text-sm text-gray-500 max-w-lg mx-auto">{t.subtitle}</p>
          </div>

          {bookmark && (
            <Link href={`/quran/${bookmark.surah}?v=${bookmark.verse}`} className="mx-auto mb-4 flex max-w-md items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 hover:border-amber-400">
              <Bookmark className="h-5 w-5 shrink-0 fill-current text-amber-700" aria-hidden />
              <span className="min-w-0">
                <span className="block text-xs font-medium text-amber-800">{tools.continueReading}</span>
                <span className="block truncate text-sm font-semibold text-emerald-900">{surahName(bookmark.surah, lang)} · {tools.verse} {dailyNumber(lang)(bookmark.verse)}</span>
              </span>
            </Link>
          )}

          {listened && SURAHS[listened.surah - 1] && player.surah === null && (
            <button type="button" onClick={() => player.playFrom(listened.surah, listened.verse)} className="mx-auto mb-4 flex w-full max-w-md items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-start hover:border-emerald-400">
              <Headphones className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden />
              <span className="min-w-0">
                <span className="block text-xs font-medium text-emerald-800">{tools.continueListening}</span>
                <span className="block truncate text-sm font-semibold text-emerald-900">{surahName(listened.surah, lang)} · {tools.verse} {dailyNumber(lang)(listened.verse)}</span>
              </span>
            </button>
          )}

          <OfflineLibrary lang={lang} />

          {/* Search */}
          <div className="relative max-w-md mx-auto mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-xl border border-emerald-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-700 placeholder:text-gray-500 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100 transition-all"
            />
          </div>

          {/* Loading skeleton */}
          {loading && <CardGridSkeleton count={12} />}

          {/* Surah grid — 3 columns on desktop for density */}
          {!loading && filteredChapters.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredChapters.map((chapter) => (
                <SurahCard key={chapter.id} chapter={chapter} t={t} lang={lang} saved={kept?.has(chapter.id)} />
              ))}
            </div>
          )}

          {/* No results */}
          {!loading && filteredChapters.length === 0 && (
            <div className="text-center py-16">
              <p className="font-arabic text-4xl text-emerald-200 mb-3">لا نتائج</p>
              <p className="text-gray-500 text-sm">{t.noResults}</p>
            </div>
          )}
        </div>
      </main>

      <Footer countryCode={formData.country} />
    </div>
  );
}
