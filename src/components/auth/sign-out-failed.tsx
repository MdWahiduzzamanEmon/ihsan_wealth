"use client";

import { X } from "lucide-react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { ACTION_TEXTS } from "@/lib/action-texts";
import { getLangFromCountry, type TransLang } from "@/lib/islamic-content";
import { DEFAULT_FORM_DATA, type ZakatFormData } from "@/types/zakat";

export function SignOutFailed({ onClose }: { onClose: () => void }) {
  const [formData] = useLocalStorage<ZakatFormData>("zakat-calculator-data", DEFAULT_FORM_DATA);
  const t = ACTION_TEXTS[getLangFromCountry(formData.country) as TransLang];
  return (
    <div role="alert" className="fixed inset-x-4 bottom-4 z-[60] mx-auto flex max-w-md items-center gap-2 rounded-lg bg-red-700 py-1 pe-1 ps-4 text-sm text-white shadow-lg">
      <p className="flex-1 py-2 text-center">{t.signOutFailed}</p>
      <button type="button" onClick={onClose} aria-label={t.cancel} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md hover:bg-white/15">
        <X className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );
}
