/** The voices the 99 names can be heard in. */
import { ASMA_UL_HUSNA } from "@/lib/asma-ul-husna-data";
import { pauseForm, speechUrl } from "@/lib/speech-text";

/** A person's recordings (public/audio/asma, one file a name), then the computer's voices. */
export const NAME_VOICES = [
  { id: "sadiq", label: "Mohammed Sadiq" },
  { id: "hamed", label: "Hamed (AI)" },
  { id: "zariyah", label: "Zariyah (AI)" },
  { id: "shakir", label: "Shakir (AI)" },
] as const;

export type NameVoice = (typeof NAME_VOICES)[number]["id"];

/** Slow enough for a child to repeat. */
const AI_RATE = "-25%";

const NUMBER_OF = new Map(ASMA_UL_HUSNA.map((n) => [n.arabic, n.id]));

const aiUrl = (voice: NameVoice, arabic: string) =>
  `${speechUrl("ar", pauseForm(arabic), AI_RATE)}&voice=${voice}`;

/** Where to get a name's sound, best first: a recording that will not load is said by Hamed. */
export function nameAudioUrls(voice: NameVoice, arabic: string): string[] {
  if (voice !== "sadiq") return [aiUrl(voice, arabic)];
  const number = NUMBER_OF.get(arabic);
  return number ? [`/audio/asma/${number}.mp3`, aiUrl("hamed", arabic)] : [aiUrl("hamed", arabic)];
}
