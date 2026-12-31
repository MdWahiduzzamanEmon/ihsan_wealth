"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { EMPTY_DAY, type DayEntry, type Entries } from "@/lib/daily-report";
import { GUEST, readLocal, syncDays, writeLocal } from "@/lib/daily-report-sync";

/** "account": kept in the account. "device": only in this browser. */
export type SaveState = "idle" | "saving" | "account" | "device";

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

  const load = useCallback(
    async () => (userId ? syncDays(supabase, userId) : { days: readLocal(GUEST), failed: false }),
    [userId, supabase]
  );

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
