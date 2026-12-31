"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { keptSurahs, offlineState, subscribeOffline } from "@/lib/quran-offline";

/** The running download, and which of this reciter's surahs are saved (null until known, and where nothing can be). */
export function useQuranOffline(reciterId: number) {
  const state = useSyncExternalStore(subscribeOffline, offlineState, offlineState);
  const [kept, setKept] = useState<Set<number> | null>(null);
  useEffect(() => {
    if (!("caches" in window)) return;
    let current = true;
    keptSurahs(reciterId)
      .then((surahs) => current && setKept(surahs))
      .catch(() => {});
    return () => {
      current = false;
    };
  }, [reciterId, state.revision]);
  return { ...state, kept };
}
