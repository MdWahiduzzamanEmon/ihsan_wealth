"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  calculatePrayerTimes,
  parseTimeToMinutes,
  type PrayerTimes,
} from "@/lib/prayer-times-calc";
import { useLocation } from "@/hooks/use-location";
import { usePrayerSettings } from "@/hooks/use-prayer-settings";

export type PrayerName = "fajr" | "sunrise" | "dhuhr" | "asr" | "maghrib" | "isha" | "tahajjud";

/** The six main prayers in chronological daytime order (tahajjud handled separately) */
const MAIN_PRAYER_ORDER: PrayerName[] = [
  "fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha",
];

export interface PrayerTimesState {
  prayerTimes: PrayerTimes | null;
  currentPrayer: PrayerName | null;
  nextPrayer: PrayerName | null;
  countdown: string;
  isLoading: boolean;
  error: string | null;
  latitude: number | null;
  longitude: number | null;
  method: string;
  setMethod: (m: string) => void;
  asrJuristic: "standard" | "hanafi";
  setAsrJuristic: (j: "standard" | "hanafi") => void;
}

export function usePrayerTimes(): PrayerTimesState {
  const { method, asrJuristic, setMethod, setAsrJuristic, country } = usePrayerSettings();
  const { latitude, longitude, error } = useLocation(country);
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimes | null>(null);
  const [currentPrayer, setCurrentPrayer] = useState<PrayerName | null>(null);
  const [nextPrayer, setNextPrayer] = useState<PrayerName | null>(null);
  const [countdown, setCountdown] = useState("--:--:--");
  const [isLoading, setIsLoading] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastDateRef = useRef<string>("");

  // Calculate prayer times - extracted so it can be called on date change
  const recalculate = useCallback(() => {
    if (latitude === null || longitude === null) return;

    const now = new Date();
    const dateStr = now.toDateString();

    // Only recalculate if the date has actually changed (or first run)
    if (lastDateRef.current === dateStr) return;
    lastDateRef.current = dateStr;

    const times = calculatePrayerTimes(
      now,
      latitude,
      longitude,
      method,
      asrJuristic,
      "12h",
    );
    setPrayerTimes(times);
    setIsLoading(false);
  }, [latitude, longitude, method, asrJuristic]);

  // Recalculate when inputs change
  useEffect(() => {
    lastDateRef.current = ""; // force recalculation
    recalculate();
  }, [recalculate]);

  // Determine current/next prayer and countdown
  const updateCurrentPrayer = useCallback(() => {
    if (!prayerTimes) return;

    // Check if the date changed (midnight crossing)
    recalculate();

    const now = new Date();
    const nowMinutes = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;

    // Build sorted list of main prayers with their times in minutes
    const prayerMinutes = MAIN_PRAYER_ORDER.map((name) => ({
      name,
      minutes: parseTimeToMinutes(prayerTimes[name]),
    }));

    // Far north, Maghrib and Isha can fall after midnight: they then belong to the end of the day.
    for (let i = 1; i < prayerMinutes.length; i++) {
      if (prayerMinutes[i].minutes < prayerMinutes[i - 1].minutes) prayerMinutes[i].minutes += 24 * 60;
    }

    // Before Fajr it is still last night, which is the far end of the same list.
    const at = nowMinutes < prayerMinutes[0].minutes ? nowMinutes + 24 * 60 : nowMinutes;
    let index = prayerMinutes.length - 1;
    while (index > 0 && at < prayerMinutes[index].minutes) index--;
    const current: PrayerName = prayerMinutes[index].name;
    const next: PrayerName = prayerMinutes[index + 1]?.name ?? "fajr";

    setCurrentPrayer(current);
    setNextPrayer(next);

    // Countdown to next prayer
    let nextMin = parseTimeToMinutes(prayerTimes[next]);
    const nowExact = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;

    if (nextMin <= nowExact) {
      nextMin += 24 * 60; // next day
    }
    const diffSec = Math.round((nextMin - nowExact) * 60);
    const h = Math.floor(diffSec / 3600);
    const m = Math.floor((diffSec % 3600) / 60);
    const s = diffSec % 60;
    setCountdown(
      `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${Math.max(0, s).toString().padStart(2, "0")}`,
    );
  }, [prayerTimes, recalculate]);

  useEffect(() => {
    updateCurrentPrayer();
    intervalRef.current = setInterval(updateCurrentPrayer, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [updateCurrentPrayer]);

  return {
    prayerTimes,
    currentPrayer,
    nextPrayer,
    countdown,
    isLoading,
    error,
    latitude,
    longitude,
    method,
    setMethod,
    asrJuristic,
    setAsrJuristic,
  };
}
