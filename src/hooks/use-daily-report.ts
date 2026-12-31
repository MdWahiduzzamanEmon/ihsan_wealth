"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { EMPTY_DAY, mergeDays, type DayEntry, type Entries } from "@/lib/daily-report";
import { fetchAll } from "@/lib/supabase/fetch-all";

/** "account": kept in the account. "device": only in this browser. */
export type SaveState = "idle" | "saving" | "account" | "device";

const GUEST = "guest";
const storageKey = (owner: string) => `daily-report:${owner}`;
const readLocal = (owner: string): Entries => {
  try {
    return JSON.parse(localStorage.getItem(storageKey(owner)) ?? "{}");
  } catch {
    return {};
  }
};
const writeLocal = (owner: string, days: Entries) => localStorage.setItem(storageKey(owner), JSON.stringify(days));

/** The daily report's days: written on the device at once, and to the account when signed in. */
export function useDailyReport() {
  const { user, supabase, loading } = useAuth();
  const userId = user?.id;
  const owner = userId ?? GUEST;
  // Kept with whose days they are, so that one account's never show, or save, under another.
  const [held, setHeld] = useState<{ owner: string; days: Entries } | null>(null);
  const [state, setState] = useState<SaveState>("idle");
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  const keep = useCallback(
    (days: Entries) => {
      writeLocal(owner, days);
      setHeld({ owner, days });
    },
    [owner]
  );

  /** The days as they now stand, with the account and the device brought up to each other. */
  const load = useCallback(async (): Promise<{ days: Entries; failed: boolean }> => {
    if (!userId) return { days: readLocal(GUEST), failed: false };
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
    const guest = readLocal(GUEST);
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
  }, [userId, supabase]);

  useEffect(() => {
    if (loading) return;
    let live = true;
    let busy = false;
    const refresh = async (first: boolean) => {
      if (busy) return;
      busy = true;
      const { days, failed } = await load();
      busy = false;
      if (!live) return;
      keep(days);
      setState((now) => (failed ? "device" : first || now === "device" ? "idle" : now));
    };
    refresh(true);
    // A page left open would otherwise save over what another device or tab has written since.
    const onReturn = () => {
      if (document.visibilityState === "visible") refresh(false);
    };
    document.addEventListener("visibilitychange", onReturn);
    window.addEventListener("focus", onReturn);
    return () => {
      live = false;
      document.removeEventListener("visibilitychange", onReturn);
      window.removeEventListener("focus", onReturn);
    };
  }, [loading, load, keep]);

  const save = useCallback(
    (date: string, change: (current: DayEntry) => Partial<Pick<DayEntry, "values" | "note">>) => {
      // The device's copy, not the screen's: another tab may have added to this day.
      const days = readLocal(owner);
      const current = days[date] ?? EMPTY_DAY;
      const entry: DayEntry = { ...current, ...change(current), updatedAt: new Date().toISOString() };
      keep({ ...days, [date]: entry });
      if (!userId) return setState("device");
      setState("saving");
      const key = `${userId}:${date}`;
      clearTimeout(timers.current.get(key));
      timers.current.set(
        key,
        setTimeout(async () => {
          const { error } = await supabase.from("daily_reports").upsert({ user_id: userId, date, data: entry, updated_at: entry.updatedAt });
          setState(error ? "device" : "account");
        }, 800)
      );
    },
    [keep, owner, supabase, userId]
  );

  return { entries: !loading && held?.owner === owner ? held.days : null, save, state };
}
