"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { getSalatDateContext } from "@/lib/hijri-utils";
import { getLocalDateStr } from "@/lib/date-utils";
import { userProfile } from "@/lib/user-profile";
import { fetchAll } from "@/lib/supabase/fetch-all";

// ─── Types ───

export type FardPrayer = "fajr" | "dhuhr" | "asr" | "maghrib" | "isha";
export type SpecialPrayer = "jummah" | "eid_al_fitr" | "eid_al_adha";
export type SunnahPrayer =
  | "sunnah_fajr"
  | "sunnah_dhuhr_before"
  | "sunnah_dhuhr_after"
  | "sunnah_maghrib"
  | "sunnah_isha";
export type NaflPrayer = "tahajjud" | "duha" | "ishraq" | "awwabin";
export type RamadanPrayer = "taraweeh" | "witr_ramadan";
export type PrayerName =
  | FardPrayer
  | SpecialPrayer
  | SunnahPrayer
  | NaflPrayer
  | RamadanPrayer;
export type PrayerType = "fard" | "sunnah" | "nafl" | "wajib" | "ramadan";
export type PrayerStatus = "prayed" | "missed" | "late" | "qaza";

export interface SalatRecord {
  id: string;
  user_id: string;
  date: string;
  prayer_name: PrayerName;
  prayer_type: PrayerType;
  status: PrayerStatus;
  in_jamaah: boolean;
  on_time: boolean;
  created_at: string;
}

// ─── Prayer metadata ───

const PRAYER_TYPE_MAP: Record<PrayerName, PrayerType> = {
  fajr: "fard",
  dhuhr: "fard",
  asr: "fard",
  maghrib: "fard",
  isha: "fard",
  jummah: "fard",
  eid_al_fitr: "wajib",
  eid_al_adha: "wajib",
  sunnah_fajr: "sunnah",
  sunnah_dhuhr_before: "sunnah",
  sunnah_dhuhr_after: "sunnah",
  sunnah_maghrib: "sunnah",
  sunnah_isha: "sunnah",
  tahajjud: "nafl",
  duha: "nafl",
  ishraq: "nafl",
  awwabin: "nafl",
  taraweeh: "ramadan",
  witr_ramadan: "ramadan",
};

export const FARD_PRAYERS: FardPrayer[] = ["fajr", "dhuhr", "asr", "maghrib", "isha"];

// ─── Stats interface ───

export interface SalatStats {
  todayFardCompleted: number;
  todayFardTotal: number;
  currentStreak: number;
  longestStreak: number;
  completionRate: number;
  onTimeRate: number;
  jamaahRate: number;
  totalFardPrayed: number;
  totalOnTime: number;
  totalJamaah: number;
  totalSunnah: number;
  // Weekly stats (actual last 7 days counts)
  weeklyAllFardDays: number;
  weeklyOnTimePrayers: number;
  weeklyJamaahDays: number;
  weeklySunnahCount: number;
}

// ─── Qaza entry ───

export interface QazaEntry {
  prayer_name: FardPrayer;
  count: number;
}

// ─── Hook ───

export function useSalatTracker(countryCode?: string) {
  const { user, isAuthenticated, supabase } = useAuth();
  const [records, setRecords] = useState<SalatRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const fetchId = useRef(0);

  // Sunnah visibility toggle — persisted in localStorage
  const [sunnahEnabled, setSunnahEnabled] = useLocalStorage("salat-sunnah-enabled", false);

  // Selected date for navigation (default today in local timezone)
  const [selectedDate, setSelectedDate] = useState(() => getLocalDateStr());

  // ─── Day context ───
  const dateContext = useMemo(() => {
    const date = new Date(selectedDate + "T12:00:00");
    return getSalatDateContext(date, countryCode);
  }, [selectedDate, countryCode]);

  // ─── Fetch records ───
  const userId = user?.id;
  /** Whose records are on screen: a reload for the same person shows no placeholder. */
  const loadedFor = useRef<string | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  /** The last tick, removal or qaza could not be stored. */
  const [saveFailed, setSaveFailed] = useState(false);

  /** All of the signed-in person's records, or null when they could not be read. */
  const fetchRecords = useCallback(async (): Promise<SalatRecord[] | null> => {
    if (!userId) return null;
    const id = ++fetchId.current;
    if (loadedFor.current !== userId) setIsLoading(true);
    try {
      await supabase.auth.getSession();
      const rows = await fetchAll<SalatRecord>((from, to) =>
        supabase.from("salat_records").select("*").eq("user_id", userId).order("date", { ascending: false }).order("id").range(from, to)
      );
      if (id !== fetchId.current) return null;
      loadedFor.current = userId;
      setRecords(rows);
      setLoadFailed(false);
      return rows;
    } catch (err) {
      console.error("Failed to fetch salat records:", err);
      if (id === fetchId.current) setLoadFailed(true);
      return null;
    } finally {
      if (id === fetchId.current) setIsLoading(false);
    }
  }, [supabase, userId]);

  useEffect(() => {
    if (!userId) {
      loadedFor.current = null;
      setRecords([]);
      setIsLoading(false);
      return;
    }
    // Fetch records and refresh streak cache on load
    fetchRecords().then((fresh) => {
      if (fresh && fresh.length > 0) updateStreakCache(fresh);
    });
  }, [userId, fetchRecords]); // eslint-disable-line react-hooks/exhaustive-deps

  // ─── Toggle prayer (upsert) ───
  const togglePrayer = useCallback(
    async (
      prayerName: PrayerName,
      status: PrayerStatus = "prayed",
      options?: { in_jamaah?: boolean; on_time?: boolean; date?: string }
    ) => {
      if (!user) return;
      const date = options?.date || selectedDate;
      const prayerType = PRAYER_TYPE_MAP[prayerName];
      const in_jamaah = options?.in_jamaah ?? false;
      const on_time = options?.on_time ?? (status === "prayed");

      setSaveFailed(false);
      try {
        await supabase.auth.getSession();
        const { error } = await supabase.from("salat_records").upsert(
          {
            user_id: user.id,
            date,
            prayer_name: prayerName,
            prayer_type: prayerType,
            status,
            in_jamaah,
            on_time,
          },
          { onConflict: "user_id,date,prayer_name" }
        );
        if (error) {
          console.error("Failed to toggle prayer:", error.message);
          setSaveFailed(true);
        } else {
          const freshRecords = await fetchRecords();
          // Update streak cache with fresh records
          updateStreakCache(freshRecords);
        }
      } catch (err) {
        console.error("Failed to toggle prayer:", err);
        setSaveFailed(true);
      }
    },
    [supabase, user, selectedDate, fetchRecords]
  );

  // ─── Remove prayer record ───
  const removePrayer = useCallback(
    async (prayerName: PrayerName, date?: string) => {
      if (!user) return;
      const targetDate = date || selectedDate;
      setSaveFailed(false);
      try {
        await supabase.auth.getSession();
        const { error } = await supabase
          .from("salat_records")
          .delete()
          .eq("user_id", user.id)
          .eq("date", targetDate)
          .eq("prayer_name", prayerName);
        if (error) {
          console.error("Failed to remove prayer:", error.message);
          setSaveFailed(true);
        } else {
          const freshRecords = await fetchRecords();
          updateStreakCache(freshRecords);
        }
      } catch (err) {
        console.error("Failed to remove prayer:", err);
        setSaveFailed(true);
      }
    },
    [supabase, user, selectedDate, fetchRecords]
  );

  // ─── Log qaza prayer ───
  const logQaza = useCallback(
    async (prayerName: FardPrayer, count: number = 1) => {
      if (!user) return;
      const today = getLocalDateStr();
      const timestamp = Date.now();
      // Insert qaza records with unique prayer_name suffix to avoid duplicate key conflicts
      for (let i = 0; i < count; i++) {
        const qazaName = `${prayerName}_qaza_${timestamp}_${i}` as PrayerName;
        try {
          await supabase.auth.getSession();
          const { error } = await supabase.from("salat_records").insert({
            user_id: user.id,
            date: today,
            prayer_name: qazaName,
            prayer_type: "fard",
            status: "qaza" as PrayerStatus,
            in_jamaah: false,
            on_time: false,
          });
          if (error) {
            console.error("Failed to log qaza:", error.message);
            setSaveFailed(true);
          }
        } catch (err) {
          console.error("Failed to log qaza:", err);
          setSaveFailed(true);
        }
      }
      const freshRecords = await fetchRecords();
      updateStreakCache(freshRecords);
    },
    [supabase, user, fetchRecords]
  );

  // ─── Update streak cache ───
  const updateStreakCache = useCallback(async (recs: SalatRecord[] | null) => {
    if (!user || !recs) return;
    try {
      const streak = computeStreak(recs);
      const fardRecords = recs.filter((r) => r.prayer_type === "fard" && r.status !== "missed" && !r.prayer_name.includes("_qaza_"));
      const onTimeRecords = fardRecords.filter((r) => r.on_time);
      const jamaahRecords = fardRecords.filter((r) => r.in_jamaah);
      const sunnahRecords = recs.filter((r) => r.prayer_type === "sunnah");

      // Named only if the person chose to be; otherwise the leaderboard shows no name.
      const displayName = user.user_metadata?.show_on_leaderboard ? userProfile(user).name : null;

      await supabase.auth.getSession();
      await supabase.from("salat_streaks").upsert(
        {
          user_id: user.id,
          display_name: displayName,
          current_streak: streak.current,
          longest_streak: streak.longest,
          total_fard_prayed: fardRecords.length,
          total_on_time: onTimeRecords.length,
          total_jamaah: jamaahRecords.length,
          total_sunnah: sunnahRecords.length,
          last_updated: getLocalDateStr(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      );
    } catch (err) {
      console.error("Failed to update streak cache:", err);
    }
  }, [supabase, user]);

  // ─── Computed values ───

  // Records for selected date
  const selectedDateRecords = useMemo(
    () => records.filter((r) => r.date === selectedDate),
    [records, selectedDate]
  );

  // Today's records
  const today = getLocalDateStr();
  const todayRecords = useMemo(
    () => records.filter((r) => r.date === today),
    [records, today]
  );

  // Stats
  const stats: SalatStats = useMemo(() => {
    // Today's fard (exclude qaza records which have suffixed names)
    const todayFard = selectedDateRecords.filter(
      (r) => r.prayer_type === "fard" && r.status !== "missed" && !r.prayer_name.includes("_qaza_")
    );
    const todayFardCompleted = todayFard.length;

    // Streak
    const streak = computeStreak(records);

    // Overall rates (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const thirtyDaysStr = getLocalDateStr(thirtyDaysAgo);
    const recentRecords = records.filter(
      (r) => r.date >= thirtyDaysStr && r.prayer_type === "fard" && !r.prayer_name.includes("_qaza_")
    );

    const totalFardPrayed = recentRecords.filter(
      (r) => r.status === "prayed" || r.status === "late"
    ).length;
    const totalOnTime = recentRecords.filter((r) => r.on_time && r.status !== "missed").length;
    const totalJamaah = recentRecords.filter((r) => r.in_jamaah && r.status !== "missed").length;
    const totalSunnah = records.filter(
      (r) => r.date >= thirtyDaysStr && r.prayer_type === "sunnah"
    ).length;

    // Unique days in last 30 days that have records
    const uniqueDays = new Set(recentRecords.map((r) => r.date)).size;
    const expectedFard = uniqueDays * 5;

    // Weekly stats (last 7 days — actual counts, not percentages)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const sevenDaysStr = getLocalDateStr(sevenDaysAgo);
    const weeklyRecords = records.filter(
      (r) => r.date > sevenDaysStr && !r.prayer_name.includes("_qaza_")
    );

    // Days with all 5 fard completed (count jummah as valid fard on Fridays)
    const weeklyDateMap = new Map<string, Set<string>>();
    for (const r of weeklyRecords) {
      if (r.prayer_type === "fard" && (r.status === "prayed" || r.status === "late")) {
        if (!weeklyDateMap.has(r.date)) weeklyDateMap.set(r.date, new Set());
        weeklyDateMap.get(r.date)!.add(r.prayer_name);
      }
    }
    const weeklyAllFardDays = Array.from(weeklyDateMap.values()).filter((s) => s.size >= 5).length;

    // On-time fard prayers this week
    const weeklyOnTimePrayers = weeklyRecords.filter(
      (r) => r.prayer_type === "fard" && r.on_time && (r.status === "prayed" || r.status === "late")
    ).length;

    // Days with at least one jamaah prayer
    const weeklyJamaahDays = new Set(
      weeklyRecords.filter((r) => r.in_jamaah && (r.status === "prayed" || r.status === "late")).map((r) => r.date)
    ).size;

    // Sunnah prayers this week
    const weeklySunnahCount = weeklyRecords.filter((r) => r.prayer_type === "sunnah").length;

    return {
      todayFardCompleted,
      todayFardTotal: 5,
      currentStreak: streak.current,
      longestStreak: streak.longest,
      completionRate: expectedFard > 0 ? Math.round((totalFardPrayed / expectedFard) * 100) : 0,
      onTimeRate: totalFardPrayed > 0 ? Math.round((totalOnTime / totalFardPrayed) * 100) : 0,
      jamaahRate: totalFardPrayed > 0 ? Math.round((totalJamaah / totalFardPrayed) * 100) : 0,
      totalFardPrayed,
      totalOnTime,
      totalJamaah,
      totalSunnah,
      weeklyAllFardDays,
      weeklyOnTimePrayers,
      weeklyJamaahDays,
      weeklySunnahCount,
    };
  }, [records, selectedDateRecords]);

  // Qaza log: accumulated missed fard that haven't been made up + made-up counts
  const { qazaLog, qazaMadeUp } = useMemo(() => {
    const missed: Record<string, number> = {};
    const madeUp: Record<string, number> = {};

    for (const r of records) {
      if (r.prayer_type === "fard") {
        // Check if this is a qaza record (prayer_name like "fajr_qaza_..." or old-style same name with qaza status)
        if (r.status === "qaza") {
          const baseName = r.prayer_name.includes("_qaza_")
            ? r.prayer_name.split("_qaza_")[0]
            : r.prayer_name;
          if (FARD_PRAYERS.includes(baseName as FardPrayer)) {
            madeUp[baseName] = (madeUp[baseName] || 0) + 1;
          }
        } else if (r.status === "missed") {
          const slot = fardSlot(r.prayer_name);
          if (slot) missed[slot] = (missed[slot] || 0) + 1;
        }
      }
    }

    const log: QazaEntry[] = FARD_PRAYERS.map((prayer) => ({
      prayer_name: prayer,
      count: Math.max(0, (missed[prayer] || 0) - (madeUp[prayer] || 0)),
    })).filter((e) => e.count > 0);

    const madeUpEntries: QazaEntry[] = FARD_PRAYERS.map((prayer) => ({
      prayer_name: prayer,
      count: madeUp[prayer] || 0,
    }));

    return { qazaLog: log, qazaMadeUp: madeUpEntries };
  }, [records]);

  const totalQazaRemaining = useMemo(
    () => qazaLog.reduce((sum, e) => sum + e.count, 0),
    [qazaLog]
  );

  const totalQazaMadeUp = useMemo(
    () => qazaMadeUp.reduce((sum, e) => sum + e.count, 0),
    [qazaMadeUp]
  );

  // ─── Date navigation ───
  const goToPreviousDay = useCallback(() => {
    const d = new Date(selectedDate + "T12:00:00");
    d.setDate(d.getDate() - 1);
    setSelectedDate(getLocalDateStr(d));
  }, [selectedDate]);

  const goToNextDay = useCallback(() => {
    const d = new Date(selectedDate + "T12:00:00");
    d.setDate(d.getDate() + 1);
    const todayStr = getLocalDateStr();
    const nextStr = getLocalDateStr(d);
    if (nextStr <= todayStr) {
      setSelectedDate(nextStr);
    }
  }, [selectedDate]);

  const goToToday = useCallback(() => {
    setSelectedDate(getLocalDateStr());
  }, []);

  // ─── Records for a date range (for reports) ───
  const getRecordsForRange = useCallback(
    (startDate: string, endDate: string) => {
      return records.filter((r) => r.date >= startDate && r.date <= endDate);
    },
    [records]
  );

  return {
    // Records
    records,
    selectedDateRecords,
    todayRecords,

    // Actions
    togglePrayer,
    removePrayer,
    logQaza,

    // Stats
    stats,

    // Qaza
    qazaLog,
    qazaMadeUp,
    totalQazaRemaining,
    totalQazaMadeUp,

    // Day context
    dateContext,

    // Date navigation
    selectedDate,
    setSelectedDate,
    goToPreviousDay,
    goToNextDay,
    goToToday,
    isToday: selectedDate === today,

    // Settings
    sunnahEnabled,
    setSunnahEnabled,

    // Reports helper
    getRecordsForRange,

    // Loading
    isLoading,
    loadFailed,
    saveFailed,
  };
}

// ─── Streak computation ───

/** Which of the five daily prayers a record stands for. Jumu'ah takes Dhuhr's place. */
export function fardSlot(name: PrayerName): FardPrayer | null {
  const slot = name === "jummah" ? "dhuhr" : name;
  return FARD_PRAYERS.includes(slot as FardPrayer) ? (slot as FardPrayer) : null;
}

function dayAfter(date: string, days = 1): string {
  const d = new Date(date + "T12:00:00");
  d.setDate(d.getDate() + days);
  return getLocalDateStr(d);
}

function computeStreak(records: SalatRecord[]): { current: number; longest: number } {
  const today = getLocalDateStr();
  const done = new Map<string, Set<FardPrayer>>();
  let missedToday = false;
  for (const r of records) {
    const slot = r.prayer_type === "fard" ? fardSlot(r.prayer_name) : null;
    if (!slot) continue;
    if (r.status === "prayed" || r.status === "late") {
      if (!done.has(r.date)) done.set(r.date, new Set());
      done.get(r.date)!.add(slot);
    } else if (r.status === "missed" && r.date === today) {
      missedToday = true;
    }
  }

  // A day counts when all five are prayed.
  const full = [...done].filter(([, slots]) => slots.size === FARD_PRAYERS.length).map(([date]) => date).sort();
  let longest = 0;
  let run = 0;
  let last = "";
  for (const date of full) {
    run = last && dayAfter(last) === date ? run + 1 : 1;
    longest = Math.max(longest, run);
    last = date;
  }
  const alive = !missedToday && (last === today || last === dayAfter(today, -1));
  return { current: alive ? run : 0, longest };
}
