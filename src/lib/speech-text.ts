/** Plain words from the Quran API's HTML; footnote numbers are not words, so they go too. */
export const stripHtml = (text: string) =>
  text.replace(/<sup[\s\S]*?<\/sup>/g, "").replace(/<[^>]*>/g, "");

/** Short enough that the address of one speech request stays well inside server limits. */
const MAX_SPOKEN = 600;

/** The texts as pieces for the speech service, cut at sentences, then at spaces. */
export function splitForSpeech(texts: string[]): string[] {
  const pieces: string[] = [];
  for (const raw of texts) {
    let current = "";
    for (const word of stripHtml(raw).trim().split(/\s+/)) {
      if (current && current.length + word.length + 1 > MAX_SPOKEN) {
        const end = Math.max(...[". ", "! ", "? ", "। ", "۔ "].map((mark) => current.lastIndexOf(mark)));
        const cut = end > MAX_SPOKEN / 2 ? end + 1 : current.length;
        pieces.push(current.slice(0, cut).trim());
        current = current.slice(cut).trim();
      }
      current += (current ? " " : "") + word;
    }
    if (current) pieces.push(current);
  }
  return pieces;
}

export const speechUrl = (lang: string, text: string, rate = "-10%") =>
  `/api/tts?lang=${lang}&text=${encodeURIComponent(text)}&rate=${encodeURIComponent(rate)}`;

/**
 * A word the way a reciter says it when stopping on it: the last short vowel is not sounded
 * ("ar-Rahmaan", not "ar-Rahmaanu"; "naafi'aa", not "naafi'an"), and the full stop gives the voice a falling end.
 */
export function pauseForm(word: string) {
  const stopped = word
    .trim()
    // "-an" becomes a long "aa": after a hamza the alef is not written, and the two marks come in either order.
    .replace(/([\u0621\u0623])\u064B$/, "$1\u064E\u0627")
    .replace(/\u064E?(?:\u064B(\u0651?)([\u0627\u0649])|([\u0627\u0649])\u064B)$/, (_, shadda = "", after, before) => `\u064E${shadda}${after ?? before}`)
    .replace(/[\u064B-\u0650](\u0651?)$/, (_, shadda) => shadda || "\u0652");
  return `${stopped}.`;
}
