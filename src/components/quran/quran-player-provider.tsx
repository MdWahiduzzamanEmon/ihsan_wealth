"use client";

import { createContext, useContext } from "react";
import dynamic from "next/dynamic";
import { useQuranAudio, type QuranAudio } from "@/hooks/use-quran-audio";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { getLangFromCountry, type TransLang } from "@/lib/islamic-content";
import { DEFAULT_FORM_DATA, type ZakatFormData } from "@/types/zakat";
import { orFailed } from "@/components/ui/custom/load-failed";

// The bar is only fetched once something is being recited.
const PlayerBar = dynamic(orFailed(() => import("./surah-audio-player").then((m) => m.SurahAudioPlayer)), { ssr: false });

const QuranPlayer = createContext<QuranAudio | null>(null);

export function useQuranPlayer() {
  const audio = useContext(QuranPlayer);
  if (!audio) throw new Error("useQuranPlayer needs QuranPlayerProvider");
  return audio;
}

/** Holds the recitation above the pages, so it goes on while the reader moves around the site. */
export function QuranPlayerProvider({ children }: { children: React.ReactNode }) {
  const [formData] = useLocalStorage<ZakatFormData>("zakat-calculator-data", DEFAULT_FORM_DATA);
  const lang = getLangFromCountry(formData.country) as TransLang;
  const audio = useQuranAudio(lang);
  return (
    <QuranPlayer.Provider value={audio}>
      {children}
      {audio.surah !== null && <PlayerBar audio={audio} lang={lang} />}
    </QuranPlayer.Provider>
  );
}
