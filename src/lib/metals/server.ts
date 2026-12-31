import { readFile } from "node:fs/promises";
import type { BajusRates } from "./prices";
import bundledRates from "./bajus-rates.json";

const SPOT_TTL = 5 * 60_000;
const EXCHANGE_TTL = 60 * 60_000;

/** Keeps the last good answer for `ttl`; a failure is not kept. */
function cached<T>(ttl: number, load: () => Promise<T | null>) {
  let kept: { value: T; at: number } | null = null;
  return async (): Promise<T | null> => {
    if (kept && Date.now() - kept.at < ttl) return kept.value;
    const value = await load();
    if (value) kept = { value, at: Date.now() };
    return value;
  };
}

async function getJson(url: string) {
  try {
    const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

const bothPositive = (gold: unknown, silver: unknown) =>
  typeof gold === "number" && typeof silver === "number" && gold > 0 && silver > 0
    ? { gold, silver }
    : null;

async function fromGoldApi() {
  const [gold, silver] = await Promise.all([
    getJson("https://api.gold-api.com/price/XAU"),
    getJson("https://api.gold-api.com/price/XAG"),
  ]);
  return bothPositive(gold?.price, silver?.price);
}

async function fromSwissquote() {
  const base = "https://forex-data-feed.swissquote.com/public-quotes/bboquotes/instrument";
  const mid = (data: { spreadProfilePrices?: { bid: number; ask: number }[] }[] | null) => {
    const quote = data?.[0]?.spreadProfilePrices?.[0];
    return quote ? (quote.bid + quote.ask) / 2 : null;
  };
  const [gold, silver] = await Promise.all([getJson(`${base}/XAU/USD`), getJson(`${base}/XAG/USD`)]);
  return bothPositive(mid(gold), mid(silver));
}

/** International prices in US dollars per troy ounce, or null when no source answers. */
export const spotUsd = cached(SPOT_TTL, async () => (await fromGoldApi()) ?? fromSwissquote());

const usdRates = cached(EXCHANGE_TTL, async () => {
  const urls = [
    "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json",
    "https://latest.currency-api.pages.dev/v1/currencies/usd.json",
  ];
  for (const url of urls) {
    const rates = (await getJson(url))?.usd as Record<string, number> | undefined;
    if (rates) return rates;
  }
  return null;
});

export async function usdRate(currency: string): Promise<number | null> {
  if (currency === "USD") return 1;
  return (await usdRates())?.[currency.toLowerCase()] ?? null;
}

const isRates = (value: BajusRates) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value?.date ?? "") &&
  [value.gold, value.silver].every((metal) =>
    (["22", "21", "18", "traditional"] as const).every((key) => Number(metal?.[key]) > 0)
  );

/**
 * BAJUS does not serve its page to servers, so its published rates are kept in a file: the one
 * named by BAJUS_RATES_FILE (changed on the server without a build), else the copy in the code.
 */
export async function bajusRates(): Promise<BajusRates> {
  const file = process.env.BAJUS_RATES_FILE;
  if (file) {
    try {
      const rates = JSON.parse(await readFile(file, "utf8")) as BajusRates;
      if (isRates(rates) && rates.date >= bundledRates.date) return rates;
      console.error(`[metals] ${file} is incomplete or older than the built-in rates; not used`);
    } catch (err) {
      console.error(`[metals] could not read ${file}:`, err);
    }
  }
  return bundledRates;
}
