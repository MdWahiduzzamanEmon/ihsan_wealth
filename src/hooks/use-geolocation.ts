"use client";

import { useState, useEffect } from "react";
import { COUNTRIES, TIMEZONE_TO_COUNTRY } from "@/lib/constants";

export interface GeoResult {
  detectedCountry: string | null;
  detectedCurrency: string | null;
  loading: boolean;
}

/**
 * The visitor's country, from their own device: the timezone first, then the region of the
 * browser's language. No request is made; a server lookup would find the server, not the visitor.
 */
function detectCountry() {
  const candidates = [
    TIMEZONE_TO_COUNTRY[Intl.DateTimeFormat().resolvedOptions().timeZone],
    ...navigator.languages.map((l) => l.split("-")[1]?.toUpperCase()),
  ];
  for (const code of candidates) {
    const country = COUNTRIES.find((c) => c.code === code);
    if (country) return country;
  }
  return undefined;
}

export function useGeolocation(): GeoResult {
  const [result, setResult] = useState<GeoResult>({
    detectedCountry: null,
    detectedCurrency: null,
    loading: true,
  });

  useEffect(() => {
    const country = detectCountry();
    setResult({
      detectedCountry: country?.code ?? null,
      detectedCurrency: country?.currency ?? null,
      loading: false,
    });
  }, []);

  return result;
}
