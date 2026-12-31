"use client";

import { useState, useEffect, useCallback } from "react";
import type { Chapter, Verse, VersesResponse } from "@/lib/quran-config";
import { versesUrl } from "@/lib/quran-offline";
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
  // Use the browser cache — just warm it up
  fetch(versesUrl(surahId, lang, 1)).catch(() => {});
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

  const fetchPage = useCallback(
    async (page: number, append: boolean = false) => {
      if (append) setLoadingMore(true);
      else setLoading(true);
      setError(null);

      try {
        const res = await fetch(versesUrl(surahId, lang, page));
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
    [surahId, lang]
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
