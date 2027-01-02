"use client";

import { currencyName } from "@/lib/region-names";
import { useState } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { t } from "@/lib/form-translations";
import { GRAMS_PER_OUNCE, GRAMS_PER_TOLA } from "@/lib/constants";
import { isRateStale, type MetalPrices } from "@/lib/metals/prices";
import type { ZakatFormData } from "@/types/zakat";
import type { TransLang } from "@/lib/islamic-content";
import { NumberField } from "@/components/ui/custom/number-field";

const TONES = {
  gold: {
    box: "border-amber-200 from-amber-50 to-amber-100/30",
    dot: "from-amber-400 to-amber-600",
    text: "text-amber-900",
    on: "bg-amber-700 text-white shadow-sm",
    off: "bg-amber-100 text-amber-800 hover:bg-amber-200",
  },
  silver: {
    box: "border-gray-200 from-gray-50 to-gray-100/30",
    dot: "from-gray-300 to-gray-500",
    text: "text-gray-900",
    on: "bg-gray-700 text-white shadow-sm",
    off: "bg-gray-100 text-gray-700 hover:bg-gray-200",
  },
};

const money = (symbol: string, value: number) =>
  symbol + value.toLocaleString("en-US", { maximumFractionDigits: value >= 1000 ? 0 : 2 });

interface PriceCardProps<T extends string | number> {
  lang: TransLang;
  metal: keyof typeof TONES;
  symbol: string;
  perGram: number;
  options: { value: T; label: string }[];
  selected: T;
  onSelect: (value: T) => void;
}

/** One metal's price: per vori first, then per gram and per troy ounce. */
export function PriceCard<T extends string | number>({ lang, metal, symbol, perGram, options, selected, onSelect }: PriceCardProps<T>) {
  const tone = TONES[metal];
  return (
    <div className={cn("rounded-xl border bg-gradient-to-br p-4", tone.box)}>
      <div className="flex items-center gap-2 mb-3">
        <div className={cn("h-4 w-4 rounded-full bg-gradient-to-br", tone.dot)} aria-hidden />
        <span className={cn("font-semibold", tone.text)}>{t(lang, metal)}</span>
      </div>
      {options.length > 0 && (
        <div className="flex gap-1 mb-3">
          {options.map((option) => (
            <button
              type="button"
              key={option.value}
              aria-pressed={selected === option.value}
              onClick={() => onSelect(option.value)}
              className={cn("flex-1 rounded-md px-2 py-1.5 text-xs font-semibold transition-all", selected === option.value ? tone.on : tone.off)}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
      <dl className={cn("space-y-2 text-sm", tone.text)}>
        <div className="flex justify-between items-baseline gap-2">
          <dt>{t(lang, "perTola")}</dt>
          <dd className="font-bold text-xl">{money(symbol, perGram * GRAMS_PER_TOLA)}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt>{t(lang, "perGram")}</dt>
          <dd className="font-semibold">{money(symbol, perGram)}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt>{t(lang, "perTroyOz")}</dt>
          <dd className="font-semibold">{money(symbol, perGram * GRAMS_PER_OUNCE)}</dd>
        </div>
      </dl>
    </div>
  );
}

/** Where the shown prices come from, and how old they are. */
export function PriceSource({ prices, lang }: { prices: MetalPrices; lang: TransLang }) {
  if (prices.custom) return null;
  if (prices.source !== "bajus" || !prices.rateDate) {
    return <p className="mt-3 text-xs text-muted-foreground">{t(lang, "marketRate")} ({prices.currency})</p>;
  }
  const date = new Date(prices.rateDate).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  return (
    <div className="mt-3 text-xs text-muted-foreground">
      <p>
        {t(lang, "bajusRate")} <strong>{date}</strong> ·{" "}
        <a href="https://www.bajus.org/gold-price" target="_blank" rel="noopener noreferrer" className="underline text-emerald-800">
          {t(lang, "checkBajus")}
        </a>
      </p>
      {isRateStale(prices.rateDate) && <p className="mt-1 text-amber-800 font-medium">{t(lang, "rateOld")}</p>}
    </div>
  );
}

interface OwnPriceProps {
  formData: ZakatFormData;
  onChange: (updates: Partial<ZakatFormData>) => void;
  prices: MetalPrices;
  lang: TransLang;
}

/** The user's own price per vori, for where the published one differs. */
export function OwnPrice({ formData, onChange, prices, lang }: OwnPriceProps) {
  const mine = formData.customPriceCurrency === prices.currency;
  // Its own state: clearing a box to retype it must not fold the panel away.
  const [open, setOpen] = useState(!!prices.custom);
  const field = (id: "customGoldVori" | "customSilverVori", label: string) => (
    <div className="space-y-1">
      <Label htmlFor={id} className="text-xs font-medium">{label}</Label>
      <NumberField
        id={id}
        value={(mine && formData[id]) || undefined}
        onChange={(n) =>
          onChange({
            // Figures typed for another currency are dropped, not carried over.
            ...(mine ? {} : { customGoldVori: 0, customSilverVori: 0 }),
            customPriceCurrency: prices.currency,
            [id]: n ?? 0,
          })
        }
      />
    </div>
  );

  return (
    <details className="mt-3 rounded-lg border p-3" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary className="cursor-pointer text-sm font-medium">{t(lang, "yourPriceTitle")}</summary>
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {field("customGoldVori", `${t(lang, "yourGold")} (${currencyName(prices.currency, lang)})`)}
        {field("customSilverVori", `${t(lang, "yourSilver")} (${currencyName(prices.currency, lang)})`)}
      </div>
      {prices.custom && (
        <p className="mt-3 text-xs text-amber-800 font-medium">
          {t(lang, "usingYourPrice")}{" "}
          <button type="button" className="underline" onClick={() => onChange({ customPriceCurrency: undefined, customGoldVori: 0, customSilverVori: 0 })}>
            {t(lang, "usePublished")}
          </button>
        </p>
      )}
    </details>
  );
}
