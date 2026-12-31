"use client";

import { useCallback } from "react";
import { useArabicSpeech } from "@/hooks/use-arabic-speech";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { readingTakes, type AiVoice } from "@/lib/arabic-voices";
import { duaRecitationUrls } from "@/lib/dua-recitations";

/** The computer voice the listener chose for what no qari's recording covers. */
export const useDuaVoice = () => useLocalStorage<AiVoice>("dua-voice", "hamed");

/** A dua: the qari's recitation when it is a verse of the Quran, else the chosen voice, phrase by phrase. */
export function useDuaSpeech(id: string, arabic: string) {
  const [voice] = useDuaVoice();
  const takesFor = useCallback(() => {
    const read = readingTakes(voice, arabic);
    const recited = duaRecitationUrls(id);
    return recited ? [recited, ...read] : read;
  }, [voice, id, arabic]);
  return useArabicSpeech({ takesFor });
}
