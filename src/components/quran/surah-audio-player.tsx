"use client";

import { localDigits } from "@/lib/display-time";
import { surahName } from "@/lib/surah-names";
import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Play, Pause, SkipBack, SkipForward, X, Loader2, Languages, Repeat, Repeat1, ListEnd } from "lucide-react";
import { RECITERS, PLAYER_TEXTS, reciterName } from "@/lib/quran-config";
import { PLAYBACK_RATES, type QuranAudio } from "@/hooks/use-quran-audio";
import type { TransLang } from "@/lib/islamic-content";
import { cn } from "@/lib/utils";
import { useFloatingOffset } from "@/hooks/use-floating-offset";

// The whole player on the surah's own page; one row of it everywhere else.
const PLAYER_HEIGHT = "calc(11rem + env(safe-area-inset-bottom))";
const SMALL_HEIGHT = "calc(4.5rem + env(safe-area-inset-bottom))";

function formatTime(seconds: number): string {
  if (!seconds || !isFinite(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

const ICON_BUTTON =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-emerald-100 hover:bg-white/10 hover:text-white disabled:opacity-40 disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-amber-300 transition-colors";
const SELECT =
  "h-9 min-w-0 rounded-lg border border-emerald-600 bg-emerald-900 px-2 text-xs text-emerald-50 focus-visible:outline-2 focus-visible:outline-amber-300";

interface SurahAudioPlayerProps {
  audio: QuranAudio;
  lang: TransLang;
}

export function SurahAudioPlayer({ audio, lang }: SurahAudioPlayerProps) {
  const t = PLAYER_TEXTS[lang] ?? PLAYER_TEXTS.en;
  const { surah, totalVerses, verse, status, isPlaying, time, duration, repeat, rate, toggle, next, prev, stop } = audio;
  const title = surah === null ? "" : surahName(surah, lang);
  const pathname = usePathname();
  const small = pathname !== `/quran/${surah}`;
  const open = verse !== null;

  // The page keeps room under its last line, and other floating things move up.
  useFloatingOffset(open, small ? SMALL_HEIGHT : PLAYER_HEIGHT, "--quran-bar");

  // Keyboard: space plays or pauses, the arrows move by a verse.
  useEffect(() => {
    // On other pages the space bar and the arrows belong to the page.
    if (!open || small) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.ctrlKey || e.metaKey || e.altKey || target.closest("input, textarea, select, button, a, summary")) return;
      if (e.key === " ") {
        e.preventDefault();
        toggle();
      } else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, small, toggle, next, prev]);

  if (verse === null) return null;

  const playButton = (size: string, icon: string) => (
    <button
      type="button"
      onClick={toggle}
      className={cn("flex shrink-0 items-center justify-center rounded-full bg-white text-emerald-800 shadow-lg hover:scale-105 active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-amber-300", size)}
      aria-label={isPlaying ? t.pause : t.play}
    >
      {status === "loading" ? (
        <Loader2 className={cn("animate-spin", icon)} aria-hidden />
      ) : isPlaying ? (
        <Pause className={cn("fill-current", icon)} aria-hidden />
      ) : (
        <Play className={cn("ml-0.5 fill-current", icon)} aria-hidden />
      )}
    </button>
  );
  const note = audio.failed ? t.failed : audio.translating ? t.translation : reciterName(audio.reciter, lang);

  if (small) {
    return (
      <section aria-label={t.player} dir="ltr" className="fixed bottom-0 inset-x-0 z-50 border-t border-emerald-700 bg-emerald-950 shadow-2xl no-print">
        <div className="mx-auto flex max-w-2xl items-center gap-2 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          <Link
            href={`/quran/${surah}?v=${verse}`}
            // Not fetched ahead: the address changes with every verse.
            prefetch={false}
            // Without internet the other page would be loaded anew, and the sound would stop.
            onClick={(e) => !navigator.onLine && e.preventDefault()}
            className="min-w-0 flex-1 rounded focus-visible:outline-2 focus-visible:outline-amber-300">
            <span className="block truncate text-sm font-semibold text-white">{title} · {t.verse} {localDigits(`${verse}/${totalVerses}`, lang)}</span>
            <span className="block truncate text-xs text-emerald-200" role="status">{note}</span>
          </Link>
          {playButton("h-11 w-11", "h-5 w-5")}
          <button type="button" onClick={stop} className={ICON_BUTTON} aria-label={t.close}>
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </section>
    );
  }

  const repeatLabel = repeat === "verse" ? t.repeatVerse : repeat === "surah" ? t.repeatSurah : t.repeatOff;

  return (
    <motion.section
      aria-label={t.player}
      dir="ltr"
      initial={{ y: 120 }}
      animate={{ y: 0 }}
      className="fixed bottom-0 inset-x-0 z-50 border-t border-emerald-700 bg-gradient-to-b from-emerald-900 to-emerald-950 shadow-2xl no-print"
    >
      {/* How far through the surah */}
      <div className="h-1 bg-emerald-950" aria-hidden>
        <div className="h-full bg-emerald-400 transition-all" style={{ width: `${totalVerses ? (verse / totalVerses) * 100 : 0}%` }} />
      </div>

      <div className="mx-auto max-w-2xl px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">
              {title} · {t.verse} {localDigits(`${verse}/${totalVerses}`, lang)}
            </p>
            <p className="truncate text-xs text-emerald-200" role="status">
              {note}
            </p>
          </div>
          <button type="button" onClick={stop} className={ICON_BUTTON} aria-label={t.close}>
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs tabular-nums text-emerald-200">
          <span className="w-9 text-right">{formatTime(time)}</span>
          <input
            type="range"
            min={0}
            max={duration || 1}
            step={0.1}
            value={Math.min(time, duration || 0)}
            onChange={(e) => audio.seek(Number(e.target.value))}
            disabled={!duration}
            aria-label={t.seek}
            aria-valuetext={`${formatTime(time)} / ${formatTime(duration)}`}
            className="h-6 flex-1 cursor-pointer accent-amber-400"
          />
          <span className="w-9">{formatTime(duration)}</span>
        </div>

        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={audio.cycleRepeat}
            className={cn(ICON_BUTTON, repeat !== "off" && "bg-amber-400/20 text-amber-300")}
            aria-label={repeatLabel}
            title={repeatLabel}
          >
            {repeat === "verse" ? <Repeat1 className="h-5 w-5" aria-hidden /> : <Repeat className="h-5 w-5" aria-hidden />}
          </button>
          <button type="button" onClick={prev} className={ICON_BUTTON} aria-label={t.previous}>
            <SkipBack className="h-6 w-6 fill-current" aria-hidden />
          </button>
          {playButton("h-14 w-14", "h-7 w-7")}
          <button type="button" onClick={next} disabled={verse >= totalVerses && surah === 114} className={ICON_BUTTON} aria-label={t.next}>
            <SkipForward className="h-6 w-6 fill-current" aria-hidden />
          </button>
          <button
            type="button"
            onClick={audio.toggleTranslation}
            className={cn(ICON_BUTTON, audio.translationEnabled && "bg-sky-400/20 text-sky-300")}
            aria-label={t.readTranslation}
            aria-pressed={audio.translationEnabled}
            title={t.readTranslation}
          >
            <Languages className="h-5 w-5" aria-hidden />
          </button>
        </div>

        <div className="mt-1 flex items-center justify-between gap-2">
          <select className={cn(SELECT, "flex-1")} aria-label={t.reciter} value={audio.reciter.id} onChange={(e) => audio.setReciter(Number(e.target.value))}>
            {RECITERS.map((r) => (
              <option key={r.id} value={r.id}>{reciterName(r, lang)}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={audio.toggleAutoNext}
            className={cn(SELECT, "inline-flex shrink-0 items-center gap-1", audio.autoNext && "border-amber-300 text-amber-300")}
            aria-pressed={audio.autoNext}
            title={t.autoNext}
          >
            <ListEnd className="h-4 w-4" aria-hidden />
            <span className="sr-only sm:not-sr-only">{t.autoNext}</span>
          </button>
          <select className={SELECT} aria-label={t.speed} value={rate} onChange={(e) => audio.setRate(Number(e.target.value))}>
            {PLAYBACK_RATES.map((r) => (
              <option key={r} value={r}>{r}×</option>
            ))}
          </select>
        </div>
      </div>
    </motion.section>
  );
}
