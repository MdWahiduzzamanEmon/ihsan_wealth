"use client";

import { useLocalStorage } from "@/hooks/use-local-storage";
import { ACTION_TEXTS } from "@/lib/action-texts";
import { getLangFromCountry, type TransLang } from "@/lib/islamic-content";
import { DEFAULT_FORM_DATA, type ZakatFormData } from "@/types/zakat";

export function SignOutFailed() {
  const [formData] = useLocalStorage<ZakatFormData>("zakat-calculator-data", DEFAULT_FORM_DATA);
  return (
    <p role="alert" className="fixed inset-x-4 bottom-4 z-[60] mx-auto max-w-md rounded-lg bg-red-700 px-4 py-3 text-center text-sm text-white shadow-lg">
      {ACTION_TEXTS[getLangFromCountry(formData.country) as TransLang].signOutFailed}
    </p>
  );
}
