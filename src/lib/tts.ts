import { EdgeTTS } from "@andresaya/edge-tts";

/** A voice that has not arrived by now is given up, so a request never hangs. */
const TIMEOUT_MS = 20_000;
const TIMED_OUT = "Speech service timed out";

/** The free speech service refuses a busy caller now and then (429); it usually takes the next try. */
const TRIES = 3;
const WAIT_MS = 1200;

// Sound already made, kept while the server runs: the same names and duas are asked for again and again.
const MAX_KEPT_BYTES = 40 * 1024 * 1024;
const kept = new Map<string, Buffer>();
let keptBytes = 0;

function keep(key: string, audio: Buffer) {
  if (audio.length > MAX_KEPT_BYTES || kept.has(key)) return;
  // A Map remembers the order of entry: the first is the one unused for longest.
  for (const [oldest, old] of kept) {
    if (keptBytes + audio.length <= MAX_KEPT_BYTES) break;
    kept.delete(oldest);
    keptBytes -= old.length;
  }
  kept.set(key, audio);
  keptBytes += audio.length;
}

async function speakOnce(text: string, voice: string, rate: string): Promise<Buffer> {
  const tts = new EdgeTTS();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      tts.synthesize(text, voice, { rate }),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(TIMED_OUT)), TIMEOUT_MS);
      }),
    ]);
    return tts.toBuffer();
  } finally {
    clearTimeout(timer);
  }
}

/** The words spoken as MP3. */
export async function synthesize(text: string, voice: string, rate: string): Promise<Buffer> {
  const key = `${voice}|${rate}|${text}`;
  const had = kept.get(key);
  if (had) {
    // Asked for again: it goes to the back of the line.
    kept.delete(key);
    kept.set(key, had);
    return had;
  }
  for (let attempt = 1; ; attempt++) {
    try {
      const audio = await speakOnce(text, voice, rate);
      if (!audio.length) throw new Error("The speech service sent no sound");
      keep(key, audio);
      return audio;
    } catch (error) {
      // A call that timed out has already taken long enough.
      const slow = error instanceof Error && error.message === TIMED_OUT;
      if (attempt >= TRIES || slow) throw error;
      await new Promise((resolve) => setTimeout(resolve, WAIT_MS * attempt));
    }
  }
}
