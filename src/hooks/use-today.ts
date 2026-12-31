"use client";

import { useSyncExternalStore } from "react";
import { getLocalDateStr } from "@/lib/date-utils";

/** Looked at again when the page is returned to, so an app left open overnight moves on. */
const onReturn = (changed: () => void) => {
  document.addEventListener("visibilitychange", changed);
  return () => document.removeEventListener("visibilitychange", changed);
};
const server = () => "";

export function useToday() {
  return useSyncExternalStore(onReturn, getLocalDateStr, server);
}
