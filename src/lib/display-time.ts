import { TOOL_TEXTS } from "@/lib/tool-texts";

/** Prayer names, clock times and method names as the reader says them. The app's own values stay English. */

const { fajr, sunrise, dhuhr, asr, maghrib, isha } = TOOL_TEXTS.bn;
const PRAYERS_BN: Record<string, string> = { fajr, sunrise, dhuhr, asr, maghrib, isha, tahajjud: "তাহাজ্জুদ", jummah: "জুমআ" };

/** What Bangla calls the part of the day of each prayer, whatever the clock says in that season. */
const PRAYER_DAY_PART: Record<string, string> = { fajr: "ভোর", dhuhr: "দুপুর", asr: "বিকাল", maghrib: "সন্ধ্যা", isha: "রাত", tahajjud: "রাত" };

const METHODS_BN: Record<string, string> = {
  MWL: "মুসলিম ওয়ার্ল্ড লীগ",
  ISNA: "ইসলামিক সোসাইটি অব নর্থ আমেরিকা",
  EGYPT: "মিসরীয় জেনারেল অথরিটি",
  MAKKAH: "উম্মুল কুরা, মক্কা",
  KARACHI: "ইসলামিক বিশ্ববিদ্যালয়, করাচি",
  KEMENAG: "ধর্ম মন্ত্রণালয়, ইন্দোনেশিয়া",
};

export const bnDigits = (text: string) => text.replace(/\d/g, (d) => String.fromCharCode(0x09e6 + Number(d)));

/** Digits of a ready-made text (a countdown, a verse number) for a Bangla reader. */
export const localDigits = (value: string | number, lang: string) => (lang === "bn" ? bnDigits(String(value)) : String(value));

export const prayerLabel = (prayer: string, english: string, lang: string) =>
  lang === "bn" ? PRAYERS_BN[prayer] ?? english : english;

export const methodLabel = (method: string, english: string, lang: string) =>
  lang === "bn" ? METHODS_BN[method] ?? english : english;

/** The part of the day Bangla puts before a clock time, in place of AM and PM. */
const dayPart = (hour: number) =>
  hour < 4 ? "রাত" : hour < 6 ? "ভোর" : hour < 12 ? "সকাল" : hour < 15 ? "দুপুর" : hour < 18 ? "বিকাল" : hour < 20 ? "সন্ধ্যা" : "রাত";

/** "5:23 PM" as "বিকাল ৫:২৩" for a Bangla reader. */
export function clockText(time: string, lang: string, prayer?: string) {
  if (lang !== "bn") return time;
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/.exec(time.trim());
  if (!match) return bnDigits(time);
  const [, hour, minute, half] = match;
  return `${(prayer && PRAYER_DAY_PART[prayer]) || dayPart((Number(hour) % 12) + (half === "PM" ? 12 : 0))} ${bnDigits(`${hour}:${minute}`)}`;
}

/** What the location hook says when no place was shared. The Bangla names the place shown, once known. */
export const locationNote = (note: string, place: string | null, lang: string) =>
  lang === "bn" ? `লোকেশন দেওয়া হয়নি। ${place ? `${place} ধরে সময় দেখানো হচ্ছে।` : "কাছের শহরের সময় দেখানো হচ্ছে।"}` : note;
