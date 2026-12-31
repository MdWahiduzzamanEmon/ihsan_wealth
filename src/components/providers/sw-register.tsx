"use client";

import { useEffect } from "react";

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    // Pages and scripts are asked for from the network first, so a new version arrives with the
    // next page: nothing is reloaded under a half-typed form or a running count.
    let timer: ReturnType<typeof setInterval> | undefined;
    let gone = false;
    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        if (!gone) timer = setInterval(() => registration.update(), 60 * 60 * 1000);
      })
      .catch(() => {
        // The site works without it
      });
    return () => {
      gone = true;
      clearInterval(timer);
    };
  }, []);

  return null;
}
