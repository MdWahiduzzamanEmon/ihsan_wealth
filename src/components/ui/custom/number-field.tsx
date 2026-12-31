"use client";

import { useState, type ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { parseNumber } from "@/lib/parse-number";

type NumberFieldProps = Omit<ComponentProps<typeof Input>, "value" | "onChange" | "type" | "max"> & {
  value: number | string | undefined;
  max?: number;
  onChange: (value: number | undefined) => void;
};

/** For callers that keep the number as text. */
export const numberText = (value: number | undefined) => (value === undefined ? "" : String(value));

/** A number box that takes Bangla and Arabic digits, which `type="number"` refuses. */
export function NumberField({ value, max = Infinity, onChange, onBlur, ...props }: NumberFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const number = value === undefined || value === "" ? undefined : Number(value);
  // What is being typed stays on screen for as long as it still means the current value. An emptied
  // box stays empty until it is left, even where the value then falls back to a figure of its own.
  const typed = draft !== null && (draft.trim() === "" || (parseNumber(draft) || 0) === (number || 0));
  return (
    <Input
      {...props}
      type="text"
      inputMode="decimal"
      autoComplete="off"
      value={typed ? draft : numberText(number)}
      onChange={(e) => {
        const raw = e.target.value;
        setDraft(raw);
        if (raw.trim() === "") return onChange(undefined);
        const next = parseNumber(raw);
        if (next !== null) onChange(Math.min(next, max));
      }}
      onBlur={(e) => {
        setDraft(null);
        onBlur?.(e);
      }}
    />
  );
}
