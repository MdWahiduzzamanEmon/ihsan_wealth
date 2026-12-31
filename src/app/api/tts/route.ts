import { NextRequest, NextResponse } from "next/server";
import { synthesize } from "@/lib/tts";
import { AI_VOICES } from "@/lib/arabic-voices";
import { allow, clientIp, tooMany } from "@/lib/rate-limit";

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

// The Arabic voices a listener may choose (names, duas, takbeer).
const ARABIC_VOICES: Record<string, string> = Object.fromEntries(AI_VOICES.map((v) => [v.id, v.speaker]));

const MAX_TEXT = 2000;

export async function GET(request: NextRequest) {
  if (!allow(`tts:${clientIp(request)}`, 120, 60_000)) return tooMany();

  const { searchParams } = request.nextUrl;
  const text = searchParams.get("text");
  const lang = searchParams.get("lang") || "en";
  const rate = searchParams.get("rate") || "-10%";
  // Only the names listed here; anything else gets the language's usual voice.
  const chosen = lang === "ar" ? ARABIC_VOICES[searchParams.get("voice") ?? ""] : undefined;

  if (!text) {
    return NextResponse.json({ error: "Missing text parameter" }, { status: 400 });
  }
  // The rate goes into the request's markup, so only a plain percentage is taken.
  if (!/^[+-]?\d{1,3}%$/.test(rate)) {
    return NextResponse.json({ error: "Bad rate" }, { status: 400 });
  }

  try {
    const audio = await synthesize(text.slice(0, MAX_TEXT), chosen || MALE_VOICES[lang] || MALE_VOICES.en, rate);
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
