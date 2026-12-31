"use client";

import { useState, useEffect, useCallback, useRef } from "react";

interface DeviceOrientationState {
  heading: number | null;
  isSupported: boolean;
  permissionState: "prompt" | "granted" | "denied" | "unsupported";
  requestPermission: () => Promise<void>;
}

// Smoothing factor for low-pass filter (0 = no smoothing, 1 = max smoothing)
const SMOOTHING_FACTOR = 0.3;

export function useDeviceOrientation(): DeviceOrientationState {
  const [heading, setHeading] = useState<number | null>(null);
  const [isSupported, setIsSupported] = useState(false);
  const [permissionState, setPermissionState] = useState<
    "prompt" | "granted" | "denied" | "unsupported"
  >("prompt");
  const lastHeading = useRef<number | null>(null);
  const listening = useRef(false);

  // Check support on mount
  useEffect(() => {
    if (typeof window === "undefined") return;

    const hasDeviceOrientation = "DeviceOrientationEvent" in window;
    setIsSupported(hasDeviceOrientation);

    if (!hasDeviceOrientation) {
      setPermissionState("unsupported");
      return;
    }

    // On non-iOS devices, check if we can just listen directly
    const needsPermission =
      typeof (DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> })
        .requestPermission === "function";

    if (!needsPermission) {
      // Non-iOS: try to start listening immediately
      setPermissionState("granted");
    }
  }, []);

  const smoothHeading = useCallback((raw: number): number => {
    if (lastHeading.current === null) {
      lastHeading.current = raw;
      return raw;
    }

    // Handle wrapping around 360/0 boundary
    let diff = raw - lastHeading.current;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;

    const smoothed =
      ((lastHeading.current + diff * (1 - SMOOTHING_FACTOR)) + 360) % 360;
    lastHeading.current = smoothed;
    return smoothed;
  }, []);

  const handleOrientation = useCallback(
    (event: DeviceOrientationEvent) => {
      const ios = (event as DeviceOrientationEvent & { webkitCompassHeading?: number }).webkitCompassHeading;
      let compassHeading: number;
      if (typeof ios === "number") compassHeading = ios;
      // Elsewhere alpha (counterclockwise) points north only when the event is absolute; otherwise its
      // zero is wherever the phone happened to be, and the arrow would point anywhere.
      else if (event.absolute && event.alpha !== null) compassHeading = 360 - event.alpha;
      else return;

      if (!isNaN(compassHeading)) {
        // Turned on its side, the top of the screen is no longer the top of the phone.
        setHeading(smoothHeading((compassHeading + (screen.orientation?.angle ?? 0)) % 360));
      }
    },
    [smoothHeading]
  );

  // Start listening when permission is granted
  useEffect(() => {
    if (permissionState !== "granted" || listening.current) return;

    listening.current = true;
    // Android gives north only through the "absolute" event.
    const type = "ondeviceorientationabsolute" in window ? "deviceorientationabsolute" : "deviceorientation";
    addEventListener(type, handleOrientation, true);

    return () => {
      listening.current = false;
      removeEventListener(type, handleOrientation, true);
    };
  }, [permissionState, handleOrientation]);

  const requestPermission = useCallback(async () => {
    if (typeof window === "undefined") return;

    const DeviceOrientationEventTyped = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<string>;
    };

    if (typeof DeviceOrientationEventTyped.requestPermission === "function") {
      try {
        const permission = await DeviceOrientationEventTyped.requestPermission();
        if (permission === "granted") {
          setPermissionState("granted");
        } else {
          setPermissionState("denied");
        }
      } catch {
        setPermissionState("denied");
      }
    } else {
      // Non-iOS: just grant
      setPermissionState("granted");
    }
  }, []);

  return {
    heading,
    isSupported,
    permissionState,
    requestPermission,
  };
}
