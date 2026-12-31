import { GRAMS_PER_OUNCE, GRAMS_PER_TOLA, NISAB_GOLD_GRAMS, NISAB_SILVER_GRAMS } from "@/lib/constants";
import type { GoldKarat, SilverGrade, ZakatFormData } from "@/types/zakat";

export interface BajusRates {
  /** The day BAJUS published them, YYYY-MM-DD. */
  date: string;
  /** BDT per gram. */
  gold: Record<"22" | "21" | "18" | "traditional", number>;
  silver: Record<SilverGrade, number>;
}

export interface MetalPrices {
  currency: string;
  /** Pure (24K) gold per gram. */
  goldPricePerGram: number;
  /** The silver price the nisab is counted with. */
  silverPricePerGram: number;
  goldPricePerOunce: number;
  silverPricePerOunce: number;
  goldPricePerTola: number;
  silverPricePerTola: number;
  timestamp: string;
  live: boolean;
  /** "bajus": Bangladesh Jewellers Association rate. "spot": international market. */
  source: "bajus" | "spot";
  rateDate?: string;
  /** Units of this currency in one US dollar, where it is known. */
  usdRate?: number;
  /** Published per-karat and per-grade rates, per gram, where the source has them. */
  goldByKarat?: Partial<Record<GoldKarat, number>>;
  silverByGrade?: Record<SilverGrade, number>;
  /** The user typed their own price. */
  custom?: boolean;
}

/** Fitra per person in Bangladesh, the Islamic Foundation's minimum for 1447 AH (2026). */
const FITR_MIN_BDT = 110;
/** Elsewhere: an approximate amount in US dollars. */
const FITR_USD = 12;
/** BAJUS changes its rates often; older than this and the user is told to check. */
const RATE_STALE_DAYS = 14;
/** An international price older than this is no longer called live. */
const LIVE_FOR_MS = 15 * 60_000;

function fromPerGram(gold: number, silver: number) {
  return {
    goldPricePerGram: gold,
    silverPricePerGram: silver,
    goldPricePerOunce: gold * GRAMS_PER_OUNCE,
    silverPricePerOunce: silver * GRAMS_PER_OUNCE,
    goldPricePerTola: gold * GRAMS_PER_TOLA,
    silverPricePerTola: silver * GRAMS_PER_TOLA,
  };
}

export function bajusPrices(rates: BajusRates): MetalPrices {
  return {
    ...fromPerGram((rates.gold["22"] * 24) / 22, rates.silver.traditional),
    currency: "BDT",
    // The day the rates are from: they are kept by hand, not watched live.
    timestamp: new Date(`${rates.date}T00:00:00+06:00`).toISOString(),
    live: false,
    source: "bajus",
    rateDate: rates.date,
    goldByKarat: { 22: rates.gold["22"], 21: rates.gold["21"], 18: rates.gold["18"] },
    silverByGrade: rates.silver,
  };
}

export function spotPrices(currency: string, goldOzUsd: number, silverOzUsd: number, usdRate: number, at = Date.now()): MetalPrices {
  return {
    ...fromPerGram((goldOzUsd * usdRate) / GRAMS_PER_OUNCE, (silverOzUsd * usdRate) / GRAMS_PER_OUNCE),
    currency,
    usdRate,
    timestamp: new Date(at).toISOString(),
    live: Date.now() - at < LIVE_FOR_MS,
    source: "spot",
  };
}

export const goldPerGram = (prices: MetalPrices, karat: GoldKarat) =>
  prices.goldByKarat?.[karat] ?? (prices.goldPricePerGram * karat) / 24;

export const silverPerGram = (prices: MetalPrices, grade: SilverGrade) =>
  prices.silverByGrade?.[grade] ?? prices.silverPricePerGram;

/** The prices with the user's own per-vori figures (22K gold, silver) in place of the published ones. */
export function withUserPrices(prices: MetalPrices, form: ZakatFormData): MetalPrices {
  if (form.customPriceCurrency !== prices.currency) return prices;
  const gold22 = form.customGoldVori ?? 0;
  const silver = form.customSilverVori ?? 0;
  if (!gold22 && !silver) return prices;
  return {
    ...prices,
    ...fromPerGram(
      gold22 ? ((gold22 / GRAMS_PER_TOLA) * 24) / 22 : prices.goldPricePerGram,
      silver ? silver / GRAMS_PER_TOLA : prices.silverPricePerGram
    ),
    goldByKarat: gold22 ? undefined : prices.goldByKarat,
    silverByGrade: silver ? undefined : prices.silverByGrade,
    custom: true,
  };
}

export const defaultFitr = (currency: string, usdRate?: number) =>
  currency === "BDT" ? FITR_MIN_BDT : Math.round(FITR_USD * (usdRate ?? 1));

export const isRateStale = (rateDate: string) =>
  Date.now() - Date.parse(rateDate) > RATE_STALE_DAYS * 86_400_000;

/** The prices as text for the AI assistant. */
export function describePrices(prices: MetalPrices): string {
  const n = (v: number) => v.toFixed(2);
  const source =
    prices.source === "bajus"
      ? `BAJUS (Bangladesh Jewellers Association) rate of ${prices.rateDate}`
      : "International spot market";
  const karats = ([22, 21, 18] as const).map(
    (k) => `  Gold ${k}K: ${n(goldPerGram(prices, k) * GRAMS_PER_TOLA)} per vori (tola)`
  );
  return [
    `Metal Prices (${prices.currency}):`,
    `  Pure gold: ${n(prices.goldPricePerGram)} per gram | ${n(prices.goldPricePerTola)} per vori`,
    ...karats,
    `  Silver: ${n(prices.silverPricePerGram)} per gram | ${n(prices.silverPricePerTola)} per vori`,
    ``,
    `Nisab Thresholds (${prices.currency}):`,
    `  Gold Nisab (${NISAB_GOLD_GRAMS}g): ${n(prices.goldPricePerGram * NISAB_GOLD_GRAMS)}`,
    `  Silver Nisab (${NISAB_SILVER_GRAMS}g): ${n(prices.silverPricePerGram * NISAB_SILVER_GRAMS)}`,
    ``,
    `Source: ${prices.custom ? "Prices entered by the user" : source}`,
  ].join("\n");
}
