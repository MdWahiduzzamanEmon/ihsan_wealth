"use client";

import { useEffect } from "react";

/** Other floating things (the assistant button) move up by this while a player is open. */
const OFFSET_VAR = "--player-offset";

export function useFloatingOffset(open: boolean, height: string, name: string = OFFSET_VAR) {
  useEffect(() => {
    if (!open) return;
    document.documentElement.style.setProperty(name, height);
    return () => {
      document.documentElement.style.removeProperty(name);
    };
  }, [open, height, name]);
}
