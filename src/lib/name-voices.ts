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

export function nameAudioUrl(voice: NameVoice, arabic: string) {
  const number = NUMBER_OF.get(arabic);
  if (voice === "sadiq" && number) return `/audio/asma/${number}.mp3`;
  return `${speechUrl("ar", pauseForm(arabic), AI_RATE)}&voice=${voice}`;
}
