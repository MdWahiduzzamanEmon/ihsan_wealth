"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import type { MetalPrices } from "@/lib/metals/prices";

export type { MetalPrices };

const REFRESH_MS = 5 * 60_000;

export function useMetalPrices(currency: string) {
  const [prices, setPrices] = useState<MetalPrices | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const latest = useRef(0);

  const fetchPrices = useCallback(async () => {
    const request = ++latest.current;
    setLoading(true);
    setError(null);
    // Another currency's prices must never be shown under this one's sign.
    setPrices((prev) => (prev?.currency === currency ? prev : null));

    try {
      const res = await fetch(`/api/metals?currency=${currency}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: MetalPrices = await res.json();
      if (request === latest.current) setPrices(data);
    } catch {
      if (request === latest.current) setError("Gold and silver prices could not be loaded.");
    } finally {
      if (request === latest.current) setLoading(false);
    }
  }, [currency]);

  useEffect(() => {
    fetchPrices();
    const interval = setInterval(fetchPrices, REFRESH_MS);
    return () => clearInterval(interval);
  }, [fetchPrices]);

  return { prices, loading, error, refetch: fetchPrices };
}
