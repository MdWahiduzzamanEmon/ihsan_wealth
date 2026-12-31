"use client";

import { useCallback } from "react";
import { useArabicSpeech } from "@/hooks/use-arabic-speech";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { nameAudioUrls, type NameVoice } from "@/lib/name-voices";

/** Speech for the 99 names, in the voice the listener last chose. */
export function useNameSpeech() {
  const [voice, setVoice] = useLocalStorage<NameVoice>("asma-voice", "sadiq");
  const takesFor = useCallback((arabic: string) => nameAudioUrls(voice, arabic).map((url) => [url]), [voice]);
  return { ...useArabicSpeech({ takesFor }), voice, setVoice };
}
