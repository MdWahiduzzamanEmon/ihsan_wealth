/** The computer's Arabic voices, and how they are made to read so that a listener can learn from them. */
import { pauseForm, speechUrl, splitForSpeech } from "@/lib/speech-text";

export const AI_VOICES = [
  { id: "hamed", label: "Hamed (AI)", speaker: "ar-SA-HamedNeural" },
  { id: "zariyah", label: "Zariyah (AI)", speaker: "ar-SA-ZariyahNeural" },
  { id: "shakir", label: "Shakir (AI)", speaker: "ar-EG-ShakirNeural" },
] as const;

export type AiVoice = (typeof AI_VOICES)[number]["id"];

/** The speech service's name for each. */
export const SPEAKERS = Object.fromEntries(AI_VOICES.map((v) => [v.id, v.speaker])) as Record<AiVoice, string>;

/** Slow enough for a child to repeat. */
export const AI_RATE = "-25%";

export const aiUrl = (voice: AiVoice, text: string) => `${speechUrl("ar", text, AI_RATE)}&voice=${voice}`;

/** A longer text with a stop at the end of every phrase, as it is given to the speech service. */
export function phrased(text: string): string {
  const phrases = text.replace(/[\u06D9\u06DC]/g, "").split(/[.،؛؟!\u06D6-\u06D8\u06DA\u06DB\u06DD]+/);
  return phrases.map((p) => p.trim()).filter(Boolean).map(pauseForm).join(" ");
}

/** FNV-1a: a short name for a piece of writing. */
function fingerprint(text: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  return (hash >>> 0).toString(16).padStart(8, "0");
}

/**
 * Where the reading of a text made ahead of time is kept (scripts/make-readings.mjs).
 * The name comes from the words, the speaker and the pace, so a change to any of them never plays an old file.
 */
export const readingPath = (voice: AiVoice, text: string) => `/audio/read/${voice}/${fingerprint(`${SPEAKERS[voice]}|${AI_RATE}|${phrased(text)}`)}.mp3`;

/** The ways to have a text read, best first: the file made ahead of time, then the speech service now. */
export function readingTakes(voice: AiVoice, text: string): string[][] {
  return [[readingPath(voice, text)], splitForSpeech([phrased(text)]).map((piece) => aiUrl(voice, piece))];
}
