"use client";

import { useState, useEffect, useCallback } from "react";
import type { Chapter, Verse, VersesResponse } from "@/lib/quran-config";
import { TRANSLATION_IDS } from "@/lib/quran-config";
import type { TransLang } from "@/lib/islamic-content";

const CHAPTERS_CACHE_KEY = "quran-chapters-v1";

/** The chapter list kept from an earlier visit. */
function getCachedChapters(): Chapter[] {
  try {
    const cached = localStorage.getItem(CHAPTERS_CACHE_KEY);
    if (cached) return JSON.parse(cached);
  } catch {}
  return [];
}

/** Prefetch verses for a surah (call on hover for instant navigation) */
export function prefetchVerses(surahId: number, lang: TransLang) {
  const translationId = TRANSLATION_IDS[lang] || TRANSLATION_IDS.en;
  const params = new URLSearchParams({
    path: `verses/by_chapter/${surahId}`,
    translations: String(translationId),
    fields: "text_uthmani",
    per_page: "20",
    page: "1",
  });
  // Use the browser cache — just warm it up
  fetch(`/api/quran?${params}`).catch(() => {});
}

export function useChapters() {
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // The kept list is read after mounting: the server has none, and both first draws must match.
  useEffect(() => {
    const cached = getCachedChapters();
    if (cached.length > 0) {
      setChapters(cached);
      setLoading(false);
      return;
    }

    fetch("/api/quran?path=chapters")
      .then((r) => r.json())
      .then((data) => {
        const ch = data.chapters || [];
        setChapters(ch);
        try {
          localStorage.setItem(CHAPTERS_CACHE_KEY, JSON.stringify(ch));
        } catch {}
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return { chapters, loading, error };
}

export function useVerses(surahId: number, lang: TransLang, enabled: boolean = true) {
  const [verses, setVerses] = useState<Verse[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const translationId = TRANSLATION_IDS[lang] || TRANSLATION_IDS.en;

  const fetchPage = useCallback(
    async (page: number, append: boolean = false) => {
      if (append) setLoadingMore(true);
      else setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          path: `verses/by_chapter/${surahId}`,
          translations: String(translationId),
          fields: "text_uthmani",
          per_page: "20",
          page: String(page),
        });

        const res = await fetch(`/api/quran?${params}`);
        if (!res.ok) throw new Error("Failed to load verses");
        const data: VersesResponse = await res.json();

        if (append) {
          setVerses((prev) => [...prev, ...data.verses]);
        } else {
          setVerses(data.verses || []);
        }

        setCurrentPage(data.pagination.current_page);
        setTotalPages(data.pagination.total_pages);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load verses");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [surahId, translationId]
  );

  useEffect(() => {
    if (!enabled) return;
    setVerses([]);
    setCurrentPage(1);
    fetchPage(1);
  }, [fetchPage, enabled]);

  const loadMore = useCallback(() => {
    if (currentPage < totalPages && !loadingMore) {
      fetchPage(currentPage + 1, true);
    }
  }, [currentPage, totalPages, loadingMore, fetchPage]);

  const hasMore = currentPage < totalPages;

  return { verses, loading, loadingMore, error, currentPage, totalPages, hasMore, loadMore };
}
