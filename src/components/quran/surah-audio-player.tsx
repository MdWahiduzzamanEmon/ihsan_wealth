"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { Play, Pause, SkipBack, SkipForward, X, Loader2, Languages, Repeat, Repeat1 } from "lucide-react";
import { RECITERS, PLAYER_TEXTS } from "@/lib/quran-config";
import { PLAYBACK_RATES, type QuranAudio } from "@/hooks/use-quran-audio";
import type { TransLang } from "@/lib/islamic-content";
import { cn } from "@/lib/utils";

/** Other floating things (the assistant button) move up by this while the player is open. */
const OFFSET_VAR = "--player-offset";
const PLAYER_HEIGHT = "10.5rem";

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
  surahName: string;
  totalVerses: number;
  lang: TransLang;
}

export function SurahAudioPlayer({ audio, surahName, totalVerses, lang }: SurahAudioPlayerProps) {
  const t = PLAYER_TEXTS[lang] ?? PLAYER_TEXTS.en;
  const { verse, status, isPlaying, time, duration, repeat, rate, toggle, next, prev, stop } = audio;
  const open = verse !== null;

  useEffect(() => {
    if (!open) return;
    document.documentElement.style.setProperty(OFFSET_VAR, PLAYER_HEIGHT);
    return () => {
      document.documentElement.style.removeProperty(OFFSET_VAR);
    };
  }, [open]);

  // Keyboard: space plays or pauses, the arrows move by a verse.
  useEffect(() => {
    if (!open) return;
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
  }, [open, toggle, next, prev]);

  if (verse === null) return null;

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
              {surahName} · {t.verse} {verse}/{totalVerses}
            </p>
            <p className="truncate text-xs text-emerald-200" role="status">
              {audio.failed ? t.failed : audio.translating ? t.translation : audio.reciter.name}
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
          <button
            type="button"
            onClick={toggle}
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-emerald-800 shadow-lg hover:scale-105 active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-amber-300"
            aria-label={isPlaying ? t.pause : t.play}
          >
            {status === "loading" ? (
              <Loader2 className="h-7 w-7 animate-spin" aria-hidden />
            ) : isPlaying ? (
              <Pause className="h-7 w-7 fill-current" aria-hidden />
            ) : (
              <Play className="ml-1 h-7 w-7 fill-current" aria-hidden />
            )}
          </button>
          <button type="button" onClick={next} disabled={verse >= totalVerses} className={ICON_BUTTON} aria-label={t.next}>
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
          <select className={cn(SELECT, "max-w-[65%]")} aria-label={t.reciter} value={audio.reciter.id} onChange={(e) => audio.setReciter(Number(e.target.value))}>
            {RECITERS.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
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
