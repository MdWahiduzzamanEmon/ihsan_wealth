"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { offlineContents, offlineState, subscribeOffline } from "@/lib/quran-offline";
import type { TransLang } from "@/lib/islamic-content";

/** The running download, and what of this reciter is saved (null until known, and where nothing can be). */
export function useQuranOffline(reciterId: number, lang: TransLang) {
  const state = useSyncExternalStore(subscribeOffline, offlineState, offlineState);
  const [saved, setSaved] = useState<Awaited<ReturnType<typeof offlineContents>> | null>(null);
  useEffect(() => {
    if (!("caches" in window)) return;
    let current = true;
    offlineContents(reciterId, lang)
      .then((contents) => current && setSaved(contents))
      .catch(() => {});
    return () => {
      current = false;
    };
  }, [reciterId, lang, state.revision]);
  return { ...state, kept: saved?.kept ?? null, stored: saved?.stored ?? false };
}
