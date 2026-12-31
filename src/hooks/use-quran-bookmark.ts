"use client";

import { useLocalStorage } from "@/hooks/use-local-storage";

export interface QuranBookmark {
  surah: number;
  verse: number;
  name: string;
}

/** Where the reader said they stopped. Kept on this device only. */
export function useQuranBookmark() {
  return useLocalStorage<QuranBookmark | null>("quran-bookmark", null);
}
