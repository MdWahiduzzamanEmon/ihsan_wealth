"use client";

import { useState } from "react";
import { parseNumber } from "@/lib/parse-number";

/** A number box that leaves what is being typed alone until the box is left. */
export function NumberField({ id, value, max, onChange }: { id: string; value: number | undefined; max: number; onChange: (value: number | undefined) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input
      id={id}
      type="text"
      inputMode="decimal"
      autoComplete="off"
      placeholder="—"
      value={draft ?? (value === undefined ? "" : String(value))}
      onChange={(e) => {
        const raw = e.target.value;
        setDraft(raw);
        if (raw.trim() === "") return onChange(undefined);
        const number = parseNumber(raw);
        if (number !== null) onChange(Math.min(number, max));
      }}
      onBlur={() => setDraft(null)}
      className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-lg font-semibold text-gray-900 focus:border-emerald-600 focus:outline-2 focus:outline-emerald-600"
    />
  );
}
