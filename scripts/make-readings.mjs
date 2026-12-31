// Makes the computer voices' readings of the duas (those no qari's recording covers) and of the takbeer,
// into public/audio/read. Run it after a dua's Arabic changes or one is added; it makes only what is missing
// and removes what no longer belongs to any text.
//   node scripts/make-readings.mjs      (Node 24, after npm ci)
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// The app's own "@/..." imports, so that the words and their file names are exactly the app's.
registerHooks({
  resolve(specifier, context, next) {
    if (!specifier.startsWith("@/")) return next(specifier, context);
    return next(pathToFileURL(join(root, "src", `${specifier.slice(2)}.ts`)).href, context);
  },
});

const { DUAS } = await import("@/lib/duas-data");
const { TAKBEER_TEXT } = await import("@/lib/takbeer");
const { AI_VOICES, AI_RATE, phrased, readingPath } = await import("@/lib/arabic-voices");
const { duaRecitationUrls } = await import("@/lib/dua-recitations");
const { synthesize } = await import("@/lib/tts");

const PAUSE_MS = 1500;
const TRIES = 6;
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

const texts = [...new Set([...DUAS.filter((d) => !duaRecitationUrls(d.id)).map((d) => d.arabic), TAKBEER_TEXT])];
let made = 0;
const failed = [];
for (const { id: voice, speaker } of AI_VOICES) {
  const wanted = new Set();
  for (const text of texts) {
    const file = join(root, "public", readingPath(voice, text));
    wanted.add(file);
    if (existsSync(file)) continue;
    mkdirSync(dirname(file), { recursive: true });
    for (let attempt = 1; ; attempt++) {
      try {
        writeFileSync(file, await synthesize(phrased(text), speaker, AI_RATE));
        made++;
        break;
      } catch (error) {
        if (attempt === TRIES) {
          failed.push(`${voice}: ${text.slice(0, 40)} (${error.message})`);
          break;
        }
        await sleep(5000 * attempt);
      }
    }
    await sleep(PAUSE_MS);
  }
  const folder = join(root, "public", "audio", "read", voice);
  for (const name of readdirSync(folder)) if (!wanted.has(join(folder, name))) rmSync(join(folder, name));
  console.log(voice, "done:", wanted.size, "texts");
}
console.log("made", made, "failed", failed.length);
for (const line of failed) console.log("  " + line);
process.exit(failed.length ? 1 : 0);
