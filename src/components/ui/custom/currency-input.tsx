"use client";

import { useLang } from "@/hooks/use-lang";
import { Named } from "@/components/ui/custom/named";
import { useState, useRef, useCallback, useId } from "react";
import { Label } from "@/components/ui/label";
import { X, type LucideIcon } from "lucide-react";
import { parseNumber, toAsciiDigits } from "@/lib/parse-number";

interface CurrencyInputProps {
  label: string;
  labelLocal?: string;
  value: number;
  onValueChange: (value: number) => void;
  icon?: LucideIcon;
  description?: string;
  descriptionLocal?: string;
  currencySymbol: string;
  placeholder?: string;
}

function formatNumber(num: number): string {
  if (!num) return "";
  // Use locale formatting with commas
  return num.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

export function CurrencyInput({
  label,
  labelLocal,
  value,
  onValueChange,
  icon: Icon,
  description,
  descriptionLocal,
  currencySymbol,
  placeholder = "0.00",
}: CurrencyInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [rawInput, setRawInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();
  const hasValue = value > 0;
  const lang = useLang();

  const handleFocus = useCallback(() => {
    setIsFocused(true);
    // Show raw number for editing
    setRawInput(value ? String(value) : "");
  }, [value]);

  const handleBlur = useCallback(() => {
    setIsFocused(false);
  }, []);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = toAsciiDigits(e.target.value);
    // A keystroke that would not leave a number (or the start of one) is not taken.
    if (val === "" || val === "." || parseNumber(val) !== null) {
      setRawInput(val);
      onValueChange(parseNumber(val) ?? 0);
    }
  }, [onValueChange]);

  const handleClear = useCallback(() => {
    // Focus first: it fills the box from the value being cleared.
    inputRef.current?.focus();
    setRawInput("");
    onValueChange(0);
  }, [onValueChange]);

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="flex items-center gap-2 text-sm font-medium text-gray-700">
        {Icon && (
          <span className={`flex h-5 w-5 items-center justify-center rounded-md ${hasValue ? "bg-emerald-100" : "bg-gray-100"} transition-colors`}>
            <Icon className={`h-3.5 w-3.5 ${hasValue ? "text-emerald-700" : "text-gray-500"} transition-colors`} />
          </span>
        )}
        <span className="flex items-center gap-2">
          <Named en={label} local={labelLocal} className="text-xs font-normal text-emerald-700" />
        </span>
      </Label>

      <div
        className={`
          relative flex items-center rounded-xl border-2 bg-white transition-all duration-200
          ${isFocused
            ? "border-emerald-500 ring-4 ring-emerald-500/10 shadow-sm"
            : hasValue
              ? "border-emerald-200 bg-emerald-50/30"
              : "border-gray-200 hover:border-gray-300"
          }
        `}
      >
        {/* Currency symbol */}
        <span className={`
          flex-shrink-0 pl-4 pr-1 text-sm font-semibold select-none
          ${isFocused ? "text-emerald-700" : hasValue ? "text-emerald-500" : "text-gray-500"}
          transition-colors
        `}>
          {currencySymbol}
        </span>

        {/* One box for both: the grouped figure at rest, the plain one while it is typed. */}
        <input
          ref={inputRef}
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={isFocused ? rawInput : formatNumber(value)}
          onFocus={handleFocus}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder={placeholder}
          className="flex-1 min-w-0 h-12 bg-transparent text-base font-medium text-gray-900 placeholder:text-gray-300 outline-none"
        />

        {/* Clear button */}
        {hasValue && !isFocused && (
          <button
            type="button"
            onClick={handleClear}
            className="flex-shrink-0 mr-2 p-1.5 rounded-full text-gray-300 hover:text-red-400 hover:bg-red-50 transition-colors"
            aria-label={lang === "bn" && labelLocal ? `${labelLocal} মুছুন` : `Clear ${label}`}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}

        {/* Value indicator dot */}
        {hasValue && !isFocused && (
          <span className="flex-shrink-0 mr-3 h-2 w-2 rounded-full bg-emerald-400" />
        )}
      </div>

      {(descriptionLocal || description) && (
        <p className="text-xs text-gray-500 pl-1">{descriptionLocal || description}</p>
      )}
    </div>
  );
}
