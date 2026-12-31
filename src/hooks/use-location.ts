"use client";

import { useEffect, useState } from "react";
import { fallbackCity } from "@/lib/timezone-cities";

/** Where to reckon prayer times for: the device's own place, else a city that fits its clock. */
export function useLocation(country: string) {
  const [place, setPlace] = useState<{ latitude: number; longitude: number } | null>(null);
  const [refused, setRefused] = useState(false);

  useEffect(() => {
    if (!navigator.geolocation) {
      queueMicrotask(() => setRefused(true));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => setPlace({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
      () => setRefused(true),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 }
    );
  }, []);

  if (place) return { ...place, error: null };
  if (!refused) return { latitude: null, longitude: null, error: null };
  // No location: say which city the times are for.
  const city = fallbackCity(country);
  return { latitude: city.lat, longitude: city.lon, error: `Location not shared. Showing times for ${city.name}.` };
}
