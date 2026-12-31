/** The computer's Arabic voices, and how they are made to read so that a listener can learn from them. */
import { pauseForm, speechUrl, splitForSpeech } from "@/lib/speech-text";

export const AI_VOICES = [
  { id: "hamed", label: "Hamed (AI)" },
  { id: "zariyah", label: "Zariyah (AI)" },
  { id: "shakir", label: "Shakir (AI)" },
] as const;

export type AiVoice = (typeof AI_VOICES)[number]["id"];

/** Slow enough for a child to repeat. */
const AI_RATE = "-25%";

export const aiUrl = (voice: AiVoice, text: string) => `${speechUrl("ar", text, AI_RATE)}&voice=${voice}`;

/** A longer text with a stop at the end of every phrase, in pieces the speech service can take. */
export function recitedUrls(voice: AiVoice, text: string): string[] {
  const phrases = text.replace(/[\u06D9\u06DC]/g, "").split(/[.،؛؟!\u06D6-\u06D8\u06DA\u06DB\u06DD]+/).map((p) => p.trim()).filter(Boolean).map(pauseForm);
  return splitForSpeech([phrases.join(" ")]).map((piece) => aiUrl(voice, piece));
}
