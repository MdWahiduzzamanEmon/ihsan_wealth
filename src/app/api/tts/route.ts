import { NextRequest, NextResponse } from "next/server";
import { synthesize } from "@/lib/tts";

// Male neural voices for each supported language (Microsoft Edge TTS)
const MALE_VOICES: Record<string, string> = {
  en: "en-US-GuyNeural",
  bn: "bn-BD-PradeepNeural",
  ur: "ur-PK-AsadNeural",
  ar: "ar-SA-HamedNeural",
  tr: "tr-TR-AhmetNeural",
  ms: "ms-MY-OsmanNeural",
  id: "id-ID-ArdiNeural",
};

const MAX_TEXT = 2000;

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const text = searchParams.get("text");
  const lang = searchParams.get("lang") || "en";
  const rate = searchParams.get("rate") || "-10%";

  if (!text) {
    return NextResponse.json({ error: "Missing text parameter" }, { status: 400 });
  }
  // The rate goes into the request's markup, so only a plain percentage is taken.
  if (!/^[+-]?\d{1,3}%$/.test(rate)) {
    return NextResponse.json({ error: "Bad rate" }, { status: 400 });
  }

  try {
    const audio = await synthesize(text.slice(0, MAX_TEXT), MALE_VOICES[lang] || MALE_VOICES.en, rate);
    return new NextResponse(new Uint8Array(audio), {
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch (err) {
    console.error("TTS generation failed:", err);
    return NextResponse.json({ error: "TTS generation failed" }, { status: 502 });
  }
}
