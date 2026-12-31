"use client";

import { useCallback } from "react";
import { useArabicSpeech } from "@/hooks/use-arabic-speech";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { nameAudioUrl, type NameVoice } from "@/lib/name-voices";

/** Speech for the 99 names, in the voice the listener last chose. */
export function useNameSpeech() {
  const [voice, setVoice] = useLocalStorage<NameVoice>("asma-voice", "sadiq");
  const urlFor = useCallback((arabic: string) => nameAudioUrl(voice, arabic), [voice]);
  return { ...useArabicSpeech({ urlFor }), voice, setVoice };
}
