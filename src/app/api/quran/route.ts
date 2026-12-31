import { NextRequest, NextResponse } from "next/server";

const QURAN_API_BASE = "https://api.quran.com/api/v4";

// Each different address is cached on this server, so only what the app asks for gets through.
const PATHS = /^(chapters|verses\/by_chapter\/\d{1,3}|verses\/by_key\/\d{1,3}:\d{1,3}|recitations\/\d{1,3}\/by_chapter\/\d{1,3}|tafsirs\/\d{1,4}\/by_ayah\/\d{1,3}:\d{1,3}|foot_notes\/\d{1,9})$/;
const PARAMS: Record<string, RegExp> = {
  translations: /^\d{1,4}$/,
  fields: /^text_uthmani$/,
  per_page: /^(20|300)$/,
  page: /^\d{1,2}$/,
};

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const path = searchParams.get("path");

  if (!path || !PATHS.test(path)) {
    return NextResponse.json({ error: "Unknown path" }, { status: 400 });
  }

  const upstream = new URL(`${QURAN_API_BASE}/${path}`);
  for (const [key, allowed] of Object.entries(PARAMS)) {
    const value = searchParams.get(key);
    if (value && allowed.test(value)) upstream.searchParams.set(key, value);
  }

  try {
    const res = await fetch(upstream.toString(), {
      headers: { Accept: "application/json" },
      next: { revalidate: 3600 }, // cache for 1 hour
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `Upstream error: ${res.status}` },
        { status: res.status }
      );
    }

    const data = await res.json();

    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch from Quran API" }, { status: 502 });
  }
}
