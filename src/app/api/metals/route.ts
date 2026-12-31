import { NextRequest, NextResponse } from "next/server";
import { publishedPrices } from "@/lib/metals/server";

export async function GET(request: NextRequest) {
  const currency = (request.nextUrl.searchParams.get("currency") || "USD").toUpperCase();
  if (!/^[A-Z]{3}$/.test(currency)) {
    return NextResponse.json({ error: "Unknown currency" }, { status: 400 });
  }

  const prices = await publishedPrices(currency);
  // Better no price than a made-up one: zakat is counted from it.
  if (!prices) return NextResponse.json({ error: "Prices are unavailable right now" }, { status: 503 });
  return NextResponse.json(prices);
}
