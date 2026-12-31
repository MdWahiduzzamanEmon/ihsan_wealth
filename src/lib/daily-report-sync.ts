import type { SupabaseClient } from "@supabase/supabase-js";
import { writeStored } from "@/hooks/use-local-storage";
import { combineDays, mergeDays, type DayEntry, type Entries } from "@/lib/daily-report";
import { fetchAll } from "@/lib/supabase/fetch-all";

export const GUEST = "guest";
/** The name each person who uses this device puts on their report. */
export const NAMES_KEY = "daily-report-names";
const readNames = (): Record<string, string> => {
  try {
    return JSON.parse(localStorage.getItem(NAMES_KEY) ?? "{}") ?? {};
  } catch {
    return {};
  }
};
/** Whether something written before signing in is still waiting to move to an account. */
export const hasGuestData = () => Object.keys(readLocal(GUEST)).length > 0 || readNames()[GUEST] !== undefined;

/** The name typed before signing in goes with the person, unless they have typed one since. */
function joinGuestName(userId: string) {
  const { [GUEST]: typed, ...names } = readNames();
  if (typed !== undefined) writeStored(NAMES_KEY, { ...names, [userId]: names[userId] ?? typed });
}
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
  if (joinGuest) joinGuestName(userId);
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
  const local = readLocal(userId);
  // Days written before signing in move to the account; a day written in both becomes one.
  const guest = joinGuest ? readLocal(GUEST) : {};
  const left: Entries = {};
  let joined = false;
  for (const [date, entry] of Object.entries(guest)) {
    const own = local[date] && remote[date] ? mergeDays({ [date]: local[date] }, { [date]: remote[date] })[date] : (local[date] ?? remote[date]);
    const day = own ? combineDays(own, entry) : entry;
    if (day) {
      local[date] = day;
      joined = true;
    } else left[date] = entry;
  }
  if (joined) {
    writeLocal(userId, local);
    writeLocal(GUEST, left);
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
