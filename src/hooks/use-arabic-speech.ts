"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { takeAudioFocus } from "@/lib/audio-focus";
import { pauseForm, speechUrl } from "@/lib/speech-text";

interface UseArabicSpeechOptions {
  lang?: string;
  rate?: string;
  /** A single name: said as a reciter stops on it. */
  asName?: boolean;
}

/** Told once how a text ended: said to the end (with its length in seconds), or cut short. */
type SpeechEnd = (finished: boolean, seconds: number) => void;

/**
 * Reusable hook for text-to-speech using server-side TTS API.
 * One click says what was clicked, whatever was playing before; the same text again stops it.
 */
export function useArabicSpeech(options: UseArabicSpeechOptions = {}) {
  const { lang = "ar", rate, asName = false } = options;
  const [voice, setVoice] = useState<{ text: string; loading: boolean } | null>(null);
  // One element for every text: phones only let an element that a tap has started play on by itself.
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const request = useRef<{ id: number; text: string | null; onEnd?: SpeechEnd }>({ id: 0, text: null });

  const settle = useCallback((finished: boolean) => {
    const { id, onEnd } = request.current;
    request.current = { id: id + 1, text: null };
    setVoice(null);
    onEnd?.(finished, audioRef.current?.duration || 0);
  }, []);

  const stop = useCallback(() => {
    audioRef.current?.pause();
    settle(false);
  }, [settle]);

  useEffect(() => stop, [stop]);

  const speak = useCallback(
    (text: string, onEnd?: SpeechEnd) => {
      const same = request.current.text === text;
      stop();
      if (same) return;

      const audio = (audioRef.current ??= new Audio());
      const id = request.current.id;
      request.current = { id, text, onEnd };
      setVoice({ text, loading: true });

      // Late events of an earlier text must not touch this one.
      const isWanted = () => request.current.id === id;
      const cut = () => {
        if (isWanted()) settle(false);
      };
      audio.onplaying = () => {
        if (isWanted()) setVoice({ text, loading: false });
      };
      audio.onended = () => {
        if (isWanted()) settle(true);
      };
      // A finished sound pauses too, just before it says it ended.
      audio.onpause = () => {
        if (!audio.ended) cut();
      };
      audio.onerror = cut;

      audio.src = speechUrl(lang, asName ? pauseForm(text) : text, rate);
      takeAudioFocus(audio);
      audio.play().catch(cut);
    },
    [lang, rate, asName, stop, settle]
  );

  return { speak, stop, current: voice?.text ?? null, loading: !!voice?.loading, speaking: !!voice && !voice.loading };
}
