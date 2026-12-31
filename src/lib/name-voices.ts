/** The voices the 99 names can be heard in. */
import { ASMA_UL_HUSNA } from "@/lib/asma-ul-husna-data";
import { pauseForm } from "@/lib/speech-text";
import { AI_VOICES, aiUrl, type AiVoice } from "@/lib/arabic-voices";

/** A person's recordings (public/audio/asma, one file a name), then the computer's voices. */
export const NAME_VOICES = [{ id: "sadiq", label: "Mohammed Sadiq" }, ...AI_VOICES] as const;

export type NameVoice = (typeof NAME_VOICES)[number]["id"];

const NUMBER_OF = new Map(ASMA_UL_HUSNA.map((n) => [n.arabic, n.id]));

const nameAiUrl = (voice: AiVoice, arabic: string) => aiUrl(voice, pauseForm(arabic));

/** Where to get a name's sound, best first: a recording that will not load is said by Hamed. */
export function nameAudioUrls(voice: NameVoice, arabic: string): string[] {
  if (voice !== "sadiq") return [nameAiUrl(voice, arabic)];
  const number = NUMBER_OF.get(arabic);
  return number ? [`/audio/asma/${number}.mp3`, nameAiUrl("hamed", arabic)] : [nameAiUrl("hamed", arabic)];
}
