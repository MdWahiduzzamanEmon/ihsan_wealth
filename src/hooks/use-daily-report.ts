"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { EMPTY_DAY, type DayEntry } from "@/lib/daily-report";

type Entries = Record<string, DayEntry>;
/** "account": kept in the account. "device": only in this browser. */
export type SaveState = "idle" | "saving" | "account" | "device";

const storageKey = (userId?: string) => `daily-report:${userId ?? "guest"}`;
const readLocal = (userId?: string): Entries => {
  try {
    return JSON.parse(localStorage.getItem(storageKey(userId)) ?? "{}");
  } catch {
    return {};
  }
};

/** The daily report's days: written on the device at once, and to the account when signed in. */
export function useDailyReport() {
  const { user, supabase, loading } = useAuth();
  const userId = user?.id;
  const [entries, setEntries] = useState<Entries | null>(null);
  const [state, setState] = useState<SaveState>("idle");
  const latest = useRef<Entries>({});
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  const keep = useCallback(
    (next: Entries) => {
      latest.current = next;
      setEntries(next);
      localStorage.setItem(storageKey(userId), JSON.stringify(next));
    },
    [userId]
  );

  useEffect(() => {
    if (loading) return;
    let live = true;
    const load = async () => {
      const merged = readLocal(userId);
      if (userId) {
        const { data, error } = await supabase.from("daily_reports").select("date, data").eq("user_id", userId).order("date", { ascending: false }).limit(1000);
        // The newer copy of each day wins.
        for (const row of data ?? []) {
          const remote = row.data as DayEntry;
          if (!merged[row.date] || merged[row.date].updatedAt < remote.updatedAt) merged[row.date] = remote;
        }
        if (error && live) setState("device");
      }
      return merged;
    };
    load().then((merged) => live && keep(merged));
    return () => {
      live = false;
    };
  }, [userId, loading, supabase, keep]);

  const save = useCallback(
    (date: string, change: Partial<Pick<DayEntry, "values" | "note">>) => {
      const entry: DayEntry = { ...(latest.current[date] ?? EMPTY_DAY), ...change, updatedAt: new Date().toISOString() };
      keep({ ...latest.current, [date]: entry });
      if (!userId) return setState("device");
      setState("saving");
      clearTimeout(timers.current.get(date));
      timers.current.set(
        date,
        setTimeout(async () => {
          const { error } = await supabase.from("daily_reports").upsert({ user_id: userId, date, data: entry, updated_at: entry.updatedAt });
          setState(error ? "device" : "account");
        }, 800)
      );
    },
    [keep, supabase, userId]
  );

  return { entries, save, state };
}
