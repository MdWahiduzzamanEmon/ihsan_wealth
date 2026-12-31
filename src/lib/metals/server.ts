import { readFile } from "node:fs/promises";
import { bajusPrices, spotPrices, type BajusRates, type MetalPrices } from "./prices";
import bundledRates from "./bajus-rates.json";

const SPOT_TTL = 5 * 60_000;
const EXCHANGE_TTL = 60 * 60_000;

/** A price this old is no longer offered when the sources are down. */
const KEPT_AT_MOST = 24 * 60 * 60_000;
const RETRY_AFTER = 30_000;

/**
 * Keeps the last good answer for `ttl`, and goes on offering it while the source fails (for a day).
 * A failure is remembered for a moment, so an outage is not asked about on every request.
 */
function cached<T>(ttl: number, load: () => Promise<T | null>) {
  let kept: { value: T; at: number } | null = null;
  let failedAt = 0;
  return async (): Promise<{ value: T; at: number } | null> => {
    const now = Date.now();
    if (kept && now - kept.at < ttl) return kept;
    if (now - failedAt > RETRY_AFTER) {
      const value = await load();
      if (value) return (kept = { value, at: Date.now() });
      failedAt = Date.now();
    }
    return kept && now - kept.at < KEPT_AT_MOST ? kept : null;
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
const spotUsd = cached(SPOT_TTL, async () => (await fromGoldApi()) ?? fromSwissquote());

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

async function usdRate(currency: string): Promise<number | null> {
  if (currency === "USD") return 1;
  return (await usdRates())?.value[currency.toLowerCase()] ?? null;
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
async function bajusRates(): Promise<BajusRates> {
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

/** The published prices in a currency, or null when there are none to give. */
export async function publishedPrices(currency: string): Promise<MetalPrices | null> {
  if (currency === "BDT") return bajusPrices(await bajusRates());
  const [spot, rate] = await Promise.all([spotUsd(), usdRate(currency)]);
  return spot && rate ? spotPrices(currency, spot.value.gold, spot.value.silver, rate, spot.at) : null;
}
