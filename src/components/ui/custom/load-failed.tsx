"use client";

import type { ComponentType } from "react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { DEFAULT_FORM_DATA, type ZakatFormData } from "@/types/zakat";
import { getLangFromCountry, type TransLang } from "@/lib/islamic-content";
import { ACTION_TEXTS } from "@/lib/action-texts";

/** For next/dynamic: a part that fails to arrive is replaced by the notice below, not by an error page. */
export function orFailed<P>(load: () => Promise<ComponentType<P>>): () => Promise<ComponentType<P>> {
  return () => load().catch(() => LoadFailed as ComponentType<P>);
}

/** Stands where a part of the page should be when its code could not be fetched (offline, or an update). */
export function LoadFailed() {
  const [formData] = useLocalStorage<ZakatFormData>("zakat-calculator-data", DEFAULT_FORM_DATA);
  const t = ACTION_TEXTS[getLangFromCountry(formData.country) as TransLang];
  return (
    <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-center text-sm text-amber-900">
      <p>{t.partFailed}</p>
      <button type="button" onClick={() => window.location.reload()} className="mt-2 rounded-lg bg-emerald-700 px-4 py-2 font-medium text-white hover:bg-emerald-800">
        {t.retry}
      </button>
    </div>
  );
}
