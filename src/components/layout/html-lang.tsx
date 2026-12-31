"use client";

import { useEffect } from "react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { getLangFromCountry } from "@/lib/islamic-content";
import { DEFAULT_FORM_DATA, type ZakatFormData } from "@/types/zakat";

/** Tells browsers and screen readers which language the page is showing. */
export function HtmlLang() {
  const [formData, , isLoaded] = useLocalStorage<ZakatFormData>("zakat-calculator-data", DEFAULT_FORM_DATA);
  const lang = getLangFromCountry(formData.country);
  useEffect(() => {
    if (isLoaded) document.documentElement.lang = lang;
  }, [lang, isLoaded]);
  return null;
}
