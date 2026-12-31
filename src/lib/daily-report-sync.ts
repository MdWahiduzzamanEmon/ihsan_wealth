import type { SupabaseClient } from "@supabase/supabase-js";
import { mergeDays, type DayEntry, type Entries } from "@/lib/daily-report";
import { fetchAll } from "@/lib/supabase/fetch-all";

export const GUEST = "guest";
export const storageKey = (owner: string) => `daily-report:${owner}`;
export const readLocal = (owner: string): Entries => {
  try {
    return JSON.parse(localStorage.getItem(storageKey(owner)) ?? "{}");
  } catch {
    return {};
  }
};
export const writeLocal = (owner: string, days: Entries) => localStorage.setItem(storageKey(owner), JSON.stringify(days));

/** Brings the account and the device up to each other, and gives the days as they then stand. */
export async function syncDays(supabase: SupabaseClient, userId: string, joinGuest = true): Promise<{ days: Entries; failed: boolean }> {
  let remote: Entries;
  try {
    const rows = await fetchAll<{ date: string; data: DayEntry }>((from, to) =>
      supabase.from("daily_reports").select("date, data").eq("user_id", userId).order("date").range(from, to)
    );
    remote = Object.fromEntries(rows.map((row) => [row.date, row.data]));
  } catch {
    return { days: readLocal(userId), failed: true };
  }
  // Read after the wait, so that what was typed meanwhile is in it.
  let local = readLocal(userId);
  // Days written before signing in move to the account; one it already has stays where it is.
  const guest = joinGuest ? readLocal(GUEST) : {};
  const joining = Object.keys(guest).filter((date) => !remote[date] && !local[date]);
  if (joining.length > 0) {
    local = { ...local, ...Object.fromEntries(joining.map((date) => [date, guest[date]])) };
    writeLocal(userId, local);
    writeLocal(GUEST, Object.fromEntries(Object.entries(guest).filter(([date]) => !joining.includes(date))));
  }
  // Whatever the account lacks, or has an older copy of, is sent to it.
  const behind = Object.entries(local).filter(([date, entry]) => !remote[date] || remote[date].updatedAt < entry.updatedAt);
  let failed = false;
  if (behind.length > 0) {
    const { error } = await supabase
      .from("daily_reports")
      .upsert(behind.map(([date, data]) => ({ user_id: userId, date, data, updated_at: data.updatedAt })));
    failed = Boolean(error);
  }
  return { days: mergeDays(readLocal(userId), remote), failed };
}
