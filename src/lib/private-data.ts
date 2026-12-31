import type { SupabaseClient } from "@supabase/supabase-js";
import { writeStored } from "@/hooks/use-local-storage";
import { storageKey, syncDays } from "@/lib/daily-report-sync";
import { DEFAULT_FORM_DATA, type ZakatFormData } from "@/types/zakat";

const FORM_KEY = "zakat-calculator-data";
const NAMES_KEY = "daily-report-names";
const read = <T>(key: string, fallback: T): T => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
};

/** What must not stay behind on a shared device when someone signs out. */
export async function clearPrivateData(supabase: SupabaseClient, userId: string) {
  // Diary days are removed only once the account is sure to have them all.
  const { failed } = await syncDays(supabase, userId).catch(() => ({ failed: true }));
  if (!failed) localStorage.removeItem(storageKey(userId));

  const names = read<Record<string, string>>(NAMES_KEY, {});
  delete names[userId];
  writeStored(NAMES_KEY, names);

  // The calculator keeps the country and currency, and none of the amounts.
  const form = read<ZakatFormData>(FORM_KEY, DEFAULT_FORM_DATA);
  writeStored(FORM_KEY, { ...DEFAULT_FORM_DATA, country: form.country, currency: form.currency });
}
