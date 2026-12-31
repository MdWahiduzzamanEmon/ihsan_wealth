"use client";

import { useDuaVoice } from "@/hooks/use-dua-speech";
import { AI_VOICES, type AiVoice } from "@/lib/arabic-voices";
import { DUA_RECITER } from "@/lib/dua-recitations";
import type { TransLang } from "@/lib/islamic-content";

const TEXTS: Record<TransLang, { voice: string; quran: string }> = {
  en: { voice: "Voice for the other duas", quran: "Duas from the Quran are recited by" },
  bn: { voice: "অন্য দোয়ার কণ্ঠ", quran: "কুরআনের দোয়াগুলোর তিলাওয়াত:" },
  ur: { voice: "دوسری دعاؤں کی آواز", quran: "قرآنی دعاؤں کی تلاوت:" },
  ar: { voice: "صوت بقية الأدعية", quran: "أدعية القرآن بتلاوة" },
  tr: { voice: "Diğer duaların sesi", quran: "Kur'an dualarını okuyan:" },
  ms: { voice: "Suara untuk doa lain", quran: "Doa daripada al-Quran dibaca oleh" },
  id: { voice: "Suara untuk doa lain", quran: "Doa dari Al-Quran dibacakan oleh" },
};

export function DuaVoicePicker({ lang }: { lang: TransLang }) {
  const [voice, setVoice] = useDuaVoice();
  const t = TEXTS[lang];
  return (
    <div className="mb-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-gray-600">
      <p>
        {t.quran} <span className="font-medium text-emerald-800">{DUA_RECITER}</span>
      </p>
      <label className="flex items-center gap-2">
        {t.voice}
        <select value={voice} onChange={(e) => setVoice(e.target.value as AiVoice)} className="min-h-8 rounded-lg border border-emerald-200 bg-white px-2 py-1 text-xs text-gray-700">
          {AI_VOICES.map((v) => (
            <option key={v.id} value={v.id}>{v.label}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
