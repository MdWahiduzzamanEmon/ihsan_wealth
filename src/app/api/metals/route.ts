import { NextRequest, NextResponse } from "next/server";
import { bajusPrices, spotPrices } from "@/lib/metals/prices";
import { bajusRates, spotUsd, usdRate } from "@/lib/metals/server";

export async function GET(request: NextRequest) {
  const currency = (request.nextUrl.searchParams.get("currency") || "USD").toUpperCase();
  if (!/^[A-Z]{3}$/.test(currency)) {
    return NextResponse.json({ error: "Unknown currency" }, { status: 400 });
  }

  if (currency === "BDT") return NextResponse.json(bajusPrices(await bajusRates()));

  const [spot, rate] = await Promise.all([spotUsd(), usdRate(currency)]);
  // Better no price than a made-up one: zakat is counted from it.
  if (!spot || !rate) {
    return NextResponse.json({ error: "Prices are unavailable right now" }, { status: 503 });
  }
  return NextResponse.json(spotPrices(currency, spot.gold, spot.silver, rate));
}
