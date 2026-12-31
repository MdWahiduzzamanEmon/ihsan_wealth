"use client";

import { Play, Pause, SkipBack, SkipForward } from "lucide-react";
import type { useRecital } from "@/hooks/use-recital";
import type { TransLang } from "@/lib/islamic-content";
import { NAME_VOICES, type NameVoice } from "@/lib/name-voices";

const TEXTS: Record<TransLang, { playAll: string; pause: string; previous: string; next: string; times: string; yourTurn: string; voice: string }> = {
  en: { playAll: "Play all", pause: "Pause", previous: "Previous name", next: "Next name", times: "Each name", yourTurn: "Now you say it", voice: "Voice" },
  bn: { playAll: "সব শুনুন", pause: "থামান", previous: "আগের নাম", next: "পরের নাম", times: "প্রতিটি নাম", yourTurn: "এবার আপনি বলুন", voice: "কণ্ঠ" },
  ur: { playAll: "سب سنیں", pause: "روکیں", previous: "پچھلا نام", next: "اگلا نام", times: "ہر نام", yourTurn: "اب آپ کہیں", voice: "آواز" },
  ar: { playAll: "استمع للكل", pause: "إيقاف", previous: "الاسم السابق", next: "الاسم التالي", times: "كل اسم", yourTurn: "الآن ردّد", voice: "الصوت" },
  tr: { playAll: "Tümünü dinle", pause: "Duraklat", previous: "Önceki isim", next: "Sonraki isim", times: "Her isim", yourTurn: "Şimdi sen söyle", voice: "Ses" },
  ms: { playAll: "Mainkan semua", pause: "Jeda", previous: "Nama sebelumnya", next: "Nama seterusnya", times: "Setiap nama", yourTurn: "Sekarang anda sebut", voice: "Suara" },
  id: { playAll: "Putar semua", pause: "Jeda", previous: "Nama sebelumnya", next: "Nama berikutnya", times: "Setiap nama", yourTurn: "Sekarang ucapkan", voice: "Suara" },
};

const TIMES = [1, 3, 5];
const STEP = "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-emerald-800 hover:bg-emerald-50 disabled:opacity-40";

interface Props {
  recital: ReturnType<typeof useRecital>;
  total: number;
  /** The name at the recital's place, and whether it is the listener's turn to say it. */
  name: string;
  listening: boolean;
  lang: TransLang;
  voice: NameVoice;
  onVoice: (voice: NameVoice) => void;
}

const SELECT = "h-9 rounded-lg border border-gray-200 bg-white px-1";

export function RecitalBar({ recital, total, name, listening, lang, voice, onVoice }: Props) {
  const t = TEXTS[lang];
  const { playing, index, times } = recital;
  return (
    <div role="group" aria-label={t.playAll} className="sticky bottom-[calc(0.75rem+var(--quran-bar,0px))] z-30 mx-auto mt-4 max-w-md rounded-2xl border border-emerald-200 bg-white/95 p-3 shadow-lg backdrop-blur">
      <div className="flex items-baseline justify-between gap-2 px-1">
        <span className="text-xs font-semibold text-emerald-800 tabular-nums">{index + 1} / {total}</span>
        <span className="font-arabic text-lg text-gray-900" dir="rtl" lang="ar">{name}</span>
        <span className="text-xs text-amber-700">{playing && listening ? t.yourTurn : ""}</span>
      </div>
      <div className="mt-1 flex items-center justify-between gap-2">
        <label className="flex items-center gap-1 text-xs text-gray-600">
          {t.times}
          <select className={SELECT} value={times} onChange={(e) => recital.setTimes(Number(e.target.value))}>
            {TIMES.map((n) => <option key={n} value={n}>{n}×</option>)}
          </select>
        </label>
        <div className="flex items-center gap-1" dir="ltr">
          <button type="button" className={STEP} aria-label={t.previous} disabled={index === 0} onClick={() => recital.step(-1)}><SkipBack className="h-5 w-5" /></button>
          <button type="button" className="flex h-12 items-center gap-2 rounded-full bg-emerald-700 px-5 text-sm font-semibold text-white hover:bg-emerald-800" onClick={playing ? recital.pause : recital.play}>
            {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
            {playing ? t.pause : t.playAll}
          </button>
          <button type="button" className={STEP} aria-label={t.next} disabled={index === total - 1} onClick={() => recital.step(1)}><SkipForward className="h-5 w-5" /></button>
        </div>
      </div>
      <label className="mt-2 flex items-center justify-center gap-1 text-xs text-gray-600">
        {t.voice}
        <select className={SELECT} value={voice} onChange={(e) => onVoice(e.target.value as NameVoice)}>
          {NAME_VOICES.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
        </select>
      </label>
    </div>
  );
}
