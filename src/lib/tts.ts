import { EdgeTTS } from "@andresaya/edge-tts";

/** A voice that has not arrived by now is given up, so a request never hangs. */
const TIMEOUT_MS = 20_000;

/** The words spoken as MP3. */
export async function synthesize(text: string, voice: string, rate: string): Promise<Buffer> {
  const tts = new EdgeTTS();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      tts.synthesize(text, voice, { rate }),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("Speech service timed out")), TIMEOUT_MS);
      }),
    ]);
    return tts.toBuffer();
  } finally {
    clearTimeout(timer);
  }
}
