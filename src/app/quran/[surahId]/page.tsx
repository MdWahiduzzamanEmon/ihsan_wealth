"use client";

import { use, useState, useMemo, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, BookOpenText, Loader2, Play, Mic2 } from "lucide-react";
import { useChapters, useVerses } from "@/hooks/use-quran";
import { useQuranAudio } from "@/hooks/use-quran-audio";
import { useQuranBookmark } from "@/hooks/use-quran-bookmark";
import { VerseDisplay } from "@/components/quran/verse-display";
import { SurahAudioPlayer } from "@/components/quran/surah-audio-player";
import { QURAN_TEXTS, RECITERS } from "@/lib/quran-config";
import { getLangFromCountry, type TransLang } from "@/lib/islamic-content";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { DEFAULT_FORM_DATA, type ZakatFormData } from "@/types/zakat";
import { staggerContainer } from "@/lib/animations";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { VerseSkeleton } from "@/components/ui/custom/loading-skeleton";

export default function SurahPage({ params }: { params: Promise<{ surahId: string }> }) {
  const { surahId } = use(params);
  const surahNum = parseInt(surahId, 10);

  const [formData, , isFormLoaded] = useLocalStorage<ZakatFormData>("zakat-calculator-data", DEFAULT_FORM_DATA);
  const lang = getLangFromCountry(formData.country) as TransLang;
  const t = QURAN_TEXTS[lang];
  const isRtl = lang === "ar" || lang === "ur";

  const { chapters } = useChapters();
  const { verses, loading, loadingMore, error, hasMore, loadMore, currentPage, totalPages } = useVerses(surahNum, lang, isFormLoaded);

  const chapter = useMemo(() => chapters.find((c) => c.id === surahNum), [chapters, surahNum]);

  const showBismillah = surahNum !== 9 && chapter?.bismillah_pre !== false;

  // Audio hook
  const audio = useQuranAudio({
    surahId: surahNum,
    totalVerses: chapter?.verses_count || 0,
    verses,
    lang,
    surahName: chapter?.name_simple ?? "",
  });

  // Auto-scroll to currently playing verse
  const verseRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const setVerseRef = useCallback((verseNumber: number, el: HTMLDivElement | null) => {
    if (el) verseRefs.current.set(verseNumber, el);
    else verseRefs.current.delete(verseNumber);
  }, []);

  const [bookmark, setBookmark] = useQuranBookmark();
  const marked = bookmark?.surah === surahNum ? bookmark.verse : null;
  const surahName = chapter?.name_simple ?? `Surah ${surahNum}`;
  // Pressed again, the mark is taken off.
  const mark = (verse: number) => setBookmark(verse === marked ? null : { surah: surahNum, verse, name: surahName });

  // Arriving at ?v=25, from "continue reading": the verse to bring into view.
  const wanted = useRef(0);
  useEffect(() => {
    wanted.current = Number(new URLSearchParams(window.location.search).get("v")) || 0;
  }, []);

  // Load further pages until the verse being played, or looked for, is on the screen.
  const lastLoadedVerse = verses.length > 0 ? verses[verses.length - 1].verse_number : 0;
  useEffect(() => {
    // After a failure only the reader's own "load more" tries again.
    const needed = (audio.verse !== null && audio.verse >= lastLoadedVerse) || wanted.current > lastLoadedVerse;
    if (needed && hasMore && !loadingMore && !error) loadMore();
  }, [audio.verse, lastLoadedVerse, hasMore, loadingMore, error, loadMore]);

  useEffect(() => {
    if (!wanted.current || wanted.current > lastLoadedVerse) return;
    verseRefs.current.get(wanted.current)?.scrollIntoView({ block: "center" });
    wanted.current = 0;
    // Gone from the address, so that a reload does not come back here past a newer mark.
    window.history.replaceState(null, "", window.location.pathname);
  }, [lastLoadedVerse]);

  // Where the user was in this surah, so "Play Surah" goes on from there.
  const [lastVerse, setLastVerse] = useLocalStorage(`quran-last-verse-${surahNum}`, 1);
  useEffect(() => {
    if (audio.verse) setLastVerse(audio.verse);
  }, [audio.verse, setLastVerse]);

  const onScreen = audio.verse !== null && audio.verse <= lastLoadedVerse;
  useEffect(() => {
    if (!onScreen || audio.verse === null) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    verseRefs.current.get(audio.verse)?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
  }, [audio.verse, onScreen]);

  return (
    <div
      className="flex min-h-screen flex-col bg-gradient-to-b from-emerald-50/30 via-white to-amber-50/20"
      dir={isRtl ? "rtl" : "ltr"}
    >
      <Header countryCode={formData.country} />

      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-4 py-6 pb-52">
          {/* Back link */}
          <Link
            href="/quran"
            className="inline-flex items-center gap-1.5 text-sm text-emerald-700 hover:text-emerald-800 transition-colors mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            {t.backToList}
          </Link>

          {/* Surah header */}
          {chapter ? (
            <div className="text-center mb-6">
              <h1 className="text-xl font-bold text-emerald-900 mb-1">
                {chapter.name_simple}
              </h1>
              <p className="font-arabic text-2xl text-amber-700 mb-2" dir="rtl">
                {chapter.name_arabic}
              </p>
              <div className="flex items-center justify-center gap-3 text-xs text-gray-500">
                <span className={`inline-flex items-center rounded-full px-2 py-0.5 font-medium ${
                  chapter.revelation_place === "makkah"
                    ? "bg-amber-50 text-amber-700"
                    : "bg-emerald-50 text-emerald-700"
                }`}>
                  {chapter.revelation_place === "makkah" ? t.meccan : t.medinan}
                </span>
                <span>{chapter.verses_count} {t.verses}</span>
              </div>

              {/* Play Surah + Reciter */}
              <div className="flex items-center justify-center gap-2 mt-4">
                <button
                  onClick={() => audio.playFrom(audio.verse ?? (lastVerse < chapter.verses_count ? lastVerse : 1))}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-600 to-emerald-700 px-4 py-2 text-white text-sm font-semibold shadow-sm hover:from-emerald-700 hover:to-emerald-800 transition-all active:scale-95"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  {t.playFullSurah}
                </button>
                <label className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-xs font-medium text-emerald-800">
                  <Mic2 className="h-3.5 w-3.5" aria-hidden />
                  <span className="sr-only">{t.selectReciter}</span>
                  <select
                    className="bg-transparent py-0.5"
                    value={audio.reciter.id}
                    onChange={(e) => audio.setReciter(Number(e.target.value))}
                  >
                    {RECITERS.map((r) => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          ) : (
            <h1 className="text-xl font-bold text-emerald-900 text-center mb-6">
              Surah {surahNum}
            </h1>
          )}

          {/* Bismillah */}
          {showBismillah && (
            <div className="text-center mb-6 py-3 rounded-xl bg-emerald-50/50 border border-emerald-100">
              <p className="font-arabic text-2xl text-emerald-800" dir="rtl">
                {t.bismillah}
              </p>
            </div>
          )}

          {/* Loading state with spinner + skeleton */}
          {loading && <VerseSkeleton label={t.loading} />}

          {/* Verses */}
          {!loading && verses.length > 0 && (
            <motion.div
              className="space-y-3"
              variants={staggerContainer}
              initial="initial"
              animate="animate"
            >
              {verses.map((verse) => (
                <div
                  key={verse.id}
                  ref={(el) => setVerseRef(verse.verse_number, el)}
                >
                  <VerseDisplay
                    verse={verse}
                    lang={lang}
                    t={t}
                    isCurrentlyPlaying={audio.verse === verse.verse_number && audio.isPlaying}
                    onPlayVerse={audio.playVerse}
                    bookmarked={marked === verse.verse_number}
                    onBookmark={mark}
                  />
                </div>
              ))}
            </motion.div>
          )}

          {/* Pagination */}
          {!loading && (hasMore || totalPages > 1) && (
            <div className="mt-8 text-center space-y-3">
              <p className="text-xs text-gray-500">
                {t.page} {currentPage} {t.of} {totalPages}
              </p>
              {hasMore && (
                <Button
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white"
                >
                  {loadingMore ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      {t.loading}
                    </>
                  ) : (
                    t.loadMore
                  )}
                </Button>
              )}
            </div>
          )}
        </div>
      </main>

      <Footer countryCode={formData.country} />

      {/* Audio Player */}
      {chapter && (
        <SurahAudioPlayer audio={audio} surahName={chapter.name_simple} totalVerses={chapter.verses_count} lang={lang} />
      )}
    </div>
  );
}
