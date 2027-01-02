"use client";

import { useCallback } from "react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { DEFAULT_FORM_DATA } from "@/lib/constants";
import { getLangFromCountry, type TransLang } from "@/lib/islamic-content";
import { say } from "@/lib/bn-ui";
import type { ZakatFormData } from "@/types/zakat";

/** The reader's language, for a component that is not handed it. */
export function useLang(): TransLang {
  const [data] = useLocalStorage<ZakatFormData>("zakat-calculator-data", DEFAULT_FORM_DATA);
  return getLangFromCountry(data.country) as TransLang;
}

/** The screen's own words in the reader's language. */
export function useSay() {
  const lang = useLang();
  return useCallback((english: string) => say(english, lang), [lang]);
}
