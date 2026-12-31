"use client";

import { useCallback } from "react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { defaultPrayerSettings, localCountry, type AsrJuristic, type PrayerSettings } from "@/lib/prayer-defaults";
import { DEFAULT_FORM_DATA, type ZakatFormData } from "@/types/zakat";

/** The calculation method and Asr school: the visitor's own choice where made, else the country's. */
export function usePrayerSettings() {
  const [chosen, setChosen] = useLocalStorage<Partial<PrayerSettings>>("prayer-settings", {});
  const [formData] = useLocalStorage<ZakatFormData>("zakat-calculator-data", DEFAULT_FORM_DATA);
  const defaults = defaultPrayerSettings(typeof window === "undefined" ? formData.country : localCountry(formData.country));
  const setMethod = useCallback((method: string) => setChosen((now) => ({ ...now, method })), [setChosen]);
  const setAsrJuristic = useCallback((asr: AsrJuristic) => setChosen((now) => ({ ...now, asr })), [setChosen]);
  return { method: chosen.method ?? defaults.method, asrJuristic: chosen.asr ?? defaults.asr, setMethod, setAsrJuristic, country: formData.country };
}
