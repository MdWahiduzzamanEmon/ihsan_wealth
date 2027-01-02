"use client";

import { localDigits } from "@/lib/display-time";
import { use, useMemo, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, Loader2, Play, Mic2 } from "lucide-react";
import { useChapters, useVerses } from "@/hooks/use-quran";
import { usePathname } from "next/navigation";
import { SURAHS, surahName } from "@/lib/surah-names";
import { useQuranPlayer } from "@/components/quran/quran-player-provider";
import { SurahDownload } from "@/components/quran/surah-download";
import { useQuranBookmark } from "@/hooks/use-quran-bookmark";
import { VerseDisplay } from "@/components/quran/verse-display";
import { QURAN_TEXTS, RECITERS, reciterName } from "@/lib/quran-config";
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
  // The address says which surah is shown: it changes, with no page load, when the recitation moves on.
  const surahNum = Number(usePathname().split("/")[2]) || parseInt(surahId, 10);

  // A page that was following the recitation goes with it into the next surah. Nothing is asked of
  // the network: a page load here would stop the sound, with a locked phone unable to start it again.
  const { surah: playing } = useQuranPlayer();
  const following = useRef(false);
  useEffect(() => {
    if (playing === surahNum) following.current = true;
    else if (following.current && playing === surahNum + 1) {
      // The tab's name carries the surah's name, number and meaning.
      const named = (n: number) => `${SURAHS[n - 1][0]} (${n}) — ${SURAHS[n - 1][1]}`;
      document.title = document.title.replace(named(surahNum), named(playing));
      window.history.replaceState(null, "", `/quran/${playing}`);
    } else following.current = false;
  }, [playing, surahNum]);

  return <SurahView key={surahNum} surahNum={surahNum} />;
}

function SurahView({ surahNum }: { surahNum: number }) {

  const [formData, , isFormLoaded] = useLocalStorage<ZakatFormData>("zakat-calculator-data", DEFAULT_FORM_DATA);
  const lang = getLangFromCountry(formData.country) as TransLang;
  const t = QURAN_TEXTS[lang];
  const isRtl = lang === "ar" || lang === "ur";

  const { chapters } = useChapters();
  const { verses, loading, loadingMore, error, hasMore, loadMore, currentPage, totalPages } = useVerses(surahNum, lang, isFormLoaded);

  const chapter = useMemo(() => chapters.find((c) => c.id === surahNum), [chapters, surahNum]);

  const showBismillah = surahNum !== 9 && chapter?.bismillah_pre !== false;

  // The recitation belongs to the whole site; this page follows it while it is on this surah.
  const audio = useQuranPlayer();
  const playingVerse = audio.surah === surahNum ? audio.verse : null;
  const { offerVerses, playVerse } = audio;
  useEffect(() => offerVerses(surahNum, verses), [offerVerses, surahNum, verses]);
  const playHere = useCallback((n: number) => playVerse(surahNum, n), [playVerse, surahNum]);

  // Auto-scroll to currently playing verse
  const verseRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const setVerseRef = useCallback((verseNumber: number, el: HTMLDivElement | null) => {
    if (el) verseRefs.current.set(verseNumber, el);
    else verseRefs.current.delete(verseNumber);
  }, []);

  const [bookmark, setBookmark] = useQuranBookmark();
  const marked = bookmark?.surah === surahNum ? bookmark.verse : null;
  const title = surahName(surahNum, lang);
  // Pressed again, the mark is taken off.
  const mark = (verse: number) => setBookmark(verse === marked ? null : { surah: surahNum, verse, name: title });

  // Arriving at ?v=25, from "continue reading": the verse to bring into view.
  const wanted = useRef(0);
  useEffect(() => {
    wanted.current = Number(new URLSearchParams(window.location.search).get("v")) || 0;
  }, []);

  // Load further pages until the verse being played, or looked for, is on the screen.
  const lastLoadedVerse = verses.length > 0 ? verses[verses.length - 1].verse_number : 0;
  useEffect(() => {
    // After a failure only the reader's own "load more" tries again.
    const needed = (playingVerse !== null && playingVerse >= lastLoadedVerse) || wanted.current > lastLoadedVerse;
    if (needed && hasMore && !loadingMore && !error) loadMore();
  }, [playingVerse, lastLoadedVerse, hasMore, loadingMore, error, loadMore]);

  useEffect(() => {
    if (!wanted.current || wanted.current > lastLoadedVerse) return;
    verseRefs.current.get(wanted.current)?.scrollIntoView({ block: "center" });
    wanted.current = 0;
    // Gone from the address, so that a reload does not come back here past a newer mark.
    window.history.replaceState(null, "", window.location.pathname);
  }, [lastLoadedVerse]);

  // Where the user was in this surah, so "Play Surah" goes on from there.
  const [lastVerse] = useLocalStorage(`quran-last-verse-${surahNum}`, 1);
  const onScreen = playingVerse !== null && playingVerse <= lastLoadedVerse;
  useEffect(() => {
    if (!onScreen || playingVerse === null) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    verseRefs.current.get(playingVerse)?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
  }, [playingVerse, onScreen]);

  return (
    <div
      className="flex min-h-screen flex-col bg-gradient-to-b from-emerald-50/30 via-white to-amber-50/20"
      dir={isRtl ? "rtl" : "ltr"}
    >
      <Header countryCode={formData.country} />

      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-4 py-6">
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
                {title}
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
                <span>{localDigits(chapter.verses_count, lang)} {t.verses}</span>
              </div>

              {/* Play Surah + Reciter */}
              <div className="flex items-center justify-center gap-2 mt-4">
                <button
                  onClick={() => audio.playFrom(surahNum, playingVerse ?? (lastVerse < chapter.verses_count ? lastVerse : 1))}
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
                      <option key={r.id} value={r.id}>{reciterName(r, lang)}</option>
                    ))}
                  </select>
                </label>
              </div>
              <SurahDownload reciterId={audio.reciter.id} surah={surahNum} lang={lang} />
            </div>
          ) : (
            <h1 className="text-xl font-bold text-emerald-900 text-center mb-6">
              {title}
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
                    isCurrentlyPlaying={playingVerse === verse.verse_number && audio.isPlaying}
                    onPlayVerse={playHere}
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
                {t.page} {localDigits(currentPage, lang)} {t.of} {localDigits(totalPages, lang)}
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

    </div>
  );
}
