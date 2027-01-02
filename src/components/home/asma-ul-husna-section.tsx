"use client";

import { sourceText } from "@/lib/source-text";
import { pronunciation } from "@/lib/bangla-pronunciation";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Star, Volume2, Loader2, Pause, Play } from "lucide-react";
import { staggerContainer, staggerItem, fadeIn } from "@/lib/animations";
import { ASMA_UL_HUSNA } from "@/lib/asma-ul-husna-data";
import { useNameSpeech } from "@/hooks/use-name-speech";
import type { TransLang } from "@/lib/islamic-content";
import { ACTION_TEXTS } from "@/lib/action-texts";
import { useToday } from "@/hooks/use-today";

const TEXTS: Record<TransLang, {
  sectionTitle: string;
  spotlightLabel: string;
  exploreAll: string;
}> = {
  en: { sectionTitle: "99 Names of Allah", spotlightLabel: "Name", exploreAll: "Explore All 99 Names" },
  bn: { sectionTitle: "আল্লাহর ৯৯ নাম", spotlightLabel: "নাম", exploreAll: "সকল ৯৯ নাম দেখুন" },
  ur: { sectionTitle: "اللہ کے ۹۹ نام", spotlightLabel: "نام", exploreAll: "تمام ۹۹ نام دیکھیں" },
  ar: { sectionTitle: "أسماء الله الحسنى", spotlightLabel: "اسم", exploreAll: "استعرض الأسماء الحسنى كاملة" },
  tr: { sectionTitle: "Allah'ın 99 İsmi", spotlightLabel: "İsim", exploreAll: "Tüm 99 İsmi Keşfedin" },
  ms: { sectionTitle: "99 Nama Allah", spotlightLabel: "Nama", exploreAll: "Terokai Semua 99 Nama" },
  id: { sectionTitle: "99 Nama Allah", spotlightLabel: "Nama", exploreAll: "Jelajahi Semua 99 Nama" },
};

const GRID_NAMES = ASMA_UL_HUSNA.slice(0, 20);

/** Day of the year of a "YYYY-MM-DD" date. */
function dayOfYear(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return (Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 0)) / 86_400_000;
}

export function AsmaUlHusnaSection({ lang }: { lang: TransLang }) {
  const t = TEXTS[lang];
  const isRTL = lang === "ar" || lang === "ur";
  const { speak, current, speaking, loading } = useNameSpeech();

  // The page is built once and read on any day: the day's name is chosen once today is known.
  const today = useToday();
  const dayIndex = today ? dayOfYear(today) % 99 : 0;
  const [chosen, setChosen] = useState<number | null>(null);
  const currentIndex = chosen ?? dayIndex;
  const currentName = ASMA_UL_HUSNA[currentIndex];

  // The card stops turning while it is pointed at, has focus, or was stopped by its button.
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [stopped, setStopped] = useState(false);
  const paused = hovered || focused || stopped;
  const actions = ACTION_TEXTS[lang];

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      setChosen((prev) => ((prev ?? dayIndex) + 1) % 99);
    }, 5000);
    return () => clearInterval(timer);
  }, [paused, dayIndex]);

  const handleSpeak = useCallback((arabic: string, e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();
    speak(arabic);
  }, [speak]);

  return (
    <section className="mx-auto max-w-5xl px-4 py-6" dir={isRTL ? "rtl" : undefined}>
      {/* Section Header */}
      <motion.div
        variants={fadeIn}
        initial="initial"
        whileInView="animate"
        viewport={{ once: true }}
        className="text-center mb-6"
      >
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-100 px-3 py-1 mb-3">
          <span className="font-arabic text-emerald-700 text-xs">أسماء الله الحسنى</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
          {t.sectionTitle}
        </h2>
        <div className="flex items-center justify-center gap-3 mt-2">
          <div className="h-px w-12 bg-gradient-to-r from-transparent to-emerald-300/50" />
          <Star className="h-3 w-3 text-emerald-400" />
          <div className="h-px w-12 bg-gradient-to-l from-transparent to-emerald-300/50" />
        </div>
      </motion.div>

      {/* Carousel Spotlight Card */}
      <motion.div
        variants={fadeIn}
        initial="initial"
        whileInView="animate"
        viewport={{ once: true }}
        className="mb-6"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
        onBlur={() => setFocused(false)}
      >
        <div className="relative overflow-hidden rounded-2xl border border-emerald-200/60 bg-gradient-to-br from-emerald-50 via-white to-amber-50/40 p-5 sm:p-7 shadow-sm">
          {/* Decorative pattern */}
          <div className="absolute inset-0 opacity-[0.03]">
            <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              <pattern id="asma-pattern" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                <circle cx="10" cy="10" r="1.5" fill="currentColor" />
                <path d="M0 10h20M10 0v20" stroke="currentColor" strokeWidth="0.3" />
              </pattern>
              <rect width="100" height="100" fill="url(#asma-pattern)" />
            </svg>
          </div>

          <div className="relative text-center">
            <span className="inline-block text-[10px] font-medium text-emerald-800 bg-emerald-100/60 rounded-full px-2.5 py-0.5 mb-3">
              {t.spotlightLabel} #{currentName.id} / 99
            </span>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                {/* Arabic name - large calligraphy */}
                <button
                  onClick={(e) => handleSpeak(currentName.arabic, e)}
                  className="group mx-auto block cursor-pointer"
                >
                  <div className="font-arabic text-4xl sm:text-5xl text-emerald-800 mb-2 leading-relaxed group-hover:text-emerald-600 transition-colors">
                    {currentName.arabic}
                  </div>
                  <div className="flex items-center justify-center gap-1.5 mb-1">
                    {loading && current === currentName.arabic ? (
                      <Loader2 className="h-3.5 w-3.5 text-amber-600 animate-spin" />
                    ) : (
                      <Volume2 className={`h-3.5 w-3.5 transition-colors ${speaking && current === currentName.arabic ? "text-emerald-600" : "text-amber-600"}`} />
                    )}
                    <span className="text-lg sm:text-xl font-semibold text-amber-700">
                      {pronunciation(currentName.arabic, currentName.transliteration, lang)}
                    </span>
                  </div>
                </button>

                {/* Meaning */}
                <div className="text-sm font-medium text-gray-700 mb-3">
                  {currentName.meaning[lang]}
                </div>

                {/* Description */}
                <p className="text-xs text-gray-500 leading-relaxed max-w-lg mx-auto">
                  {currentName.shortDescription[lang]}
                </p>

                {currentName.quranReference && (
                  <div className="mt-3 inline-flex items-center gap-1.5 text-[10px] text-emerald-800 bg-emerald-50 rounded-full px-2.5 py-0.5">
                    <span>📖</span>
                    <span>{sourceText(`Quran ${currentName.quranReference}`, lang)}</span>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Carousel dots and the stop button */}
            <div className="flex items-center justify-center mt-3">
              {Array.from({ length: 5 }).map((_, i) => {
                const dotIndex = (currentIndex - 2 + i + 99) % 99;
                const active = dotIndex === currentIndex;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setChosen(dotIndex)}
                    aria-label={`${t.spotlightLabel} ${dotIndex + 1}`}
                    aria-current={active || undefined}
                    className="grid h-6 w-6 place-items-center"
                  >
                    <span className={`rounded-full transition-all ${active ? "h-2 w-2 bg-emerald-800" : "h-1.5 w-1.5 bg-emerald-600"}`} />
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setStopped((v) => !v)}
                aria-label={actions.stop}
                aria-pressed={stopped}
                className="ml-1 grid h-6 w-6 place-items-center rounded-full text-emerald-700 hover:bg-emerald-100"
              >
                {stopped ? <Play aria-hidden className="h-3 w-3" /> : <Pause aria-hidden className="h-3 w-3" />}
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Grid of 20 Names */}
      <motion.div
        variants={staggerContainer}
        initial="initial"
        whileInView="animate"
        viewport={{ once: true, margin: "-50px" }}
        className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-5 lg:grid-cols-5 gap-2 sm:gap-2.5"
      >
        {GRID_NAMES.map((name) => (
          <motion.div key={name.id} variants={staggerItem}>
            <button
              onClick={() => handleSpeak(name.arabic)}
              aria-pressed={current === name.arabic}
              className="group w-full rounded-xl border border-gray-100 bg-white aria-pressed:border-emerald-400 aria-pressed:bg-emerald-50 aria-pressed:ring-2 aria-pressed:ring-emerald-200 p-2.5 sm:p-3 text-center hover:border-emerald-200 hover:shadow-md hover:scale-[1.03] transition-all duration-200 cursor-pointer"
            >
              {/* Number badge */}
              <div className="mx-auto mb-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-50 text-[9px] font-bold text-emerald-700">
                {current !== name.arabic ? name.id : loading ? <Loader2 aria-hidden className="h-3 w-3 animate-spin" /> : <Volume2 aria-hidden className="h-3 w-3" />}
              </div>

              {/* Arabic name */}
              <div className="font-arabic text-base sm:text-lg font-bold text-gray-800 group-hover:text-emerald-700 transition-colors leading-tight">
                {name.arabic}
              </div>

              {/* Transliteration */}
              <div className="text-[9px] sm:text-[10px] text-gray-500 mt-0.5 truncate">
                {pronunciation(name.arabic, name.transliteration, lang)}
              </div>

              {/* Meaning - hidden on mobile */}
              <div className="hidden sm:block text-[9px] text-gray-500 mt-0.5 truncate">
                {name.meaning[lang]}
              </div>
            </button>
          </motion.div>
        ))}
      </motion.div>

      {/* Explore All Button */}
      <motion.div
        variants={fadeIn}
        initial="initial"
        whileInView="animate"
        viewport={{ once: true }}
        className="text-center mt-5"
      >
        <Link
          href="/99-names"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-700 to-emerald-800 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:shadow-md hover:from-emerald-800 hover:to-emerald-900 transition-all active:scale-[0.98]"
        >
          {t.exploreAll}
          <ArrowRight className={`h-4 w-4 ${isRTL ? "rotate-180" : ""}`} />
        </Link>
      </motion.div>
    </section>
  );
}
