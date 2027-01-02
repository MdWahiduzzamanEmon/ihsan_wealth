/**
 * Vowelled Arabic as a Bangla reader says it, the way Bangla prayer books write it:
 * a heavy letter (خ ص ض ط ظ غ ق ر) that opens a word takes the inherent vowel for fatha ("রজাবা", "রমাদান"),
 * every other letter an আ-কার, so that a bare letter inside a word always means no vowel; a word stopped on loses its last short vowel; the article joins the word before it.
 * It reads the harakat, so a text is only as right as its marks.
 */

const FATHA = "\u064E", DAMMA = "\u064F", KASRA = "\u0650", SHADDA = "\u0651", SUKUN = "\u0652";
const FATHATAN = "\u064B", DAMMATAN = "\u064C", KASRATAN = "\u064D", DAGGER_ALIF = "\u0670", MADDA = "\u0653";
/** Marks that add no sound here: other harakat, Quranic annotation, the stretching line, direction marks. */
const SILENT_MARK = /[\u0610-\u061A\u0654-\u065F\u06D6-\u06ED\u0640\u200B-\u200F]/;

const CONSONANTS: Record<string, string> = {
  "ب": "ব", "ت": "ত", "ث": "ছ", "ج": "জ", "ح": "হ", "خ": "খ", "د": "দ", "ذ": "য", "ر": "র", "ز": "য",
  "س": "স", "ش": "শ", "ص": "ছ", "ض": "দ", "ط": "ত", "ظ": "য", "غ": "গ", "ف": "ফ", "ق": "ক", "ك": "ক",
  "ل": "ল", "م": "ম", "ن": "ন", "ه": "হ", "ة": "ত", "ک": "ক", "ی": "য়", "ہ": "হ",
};
const HEAVY = new Set(["خ", "ص", "ض", "ط", "ظ", "غ", "ق", "ر"]);
const HAMZAS = new Set(["ء", "أ", "إ", "ؤ", "ئ", "آ"]);
const ALIFS = new Set(["ا", "ٱ"]);
/** Aspirated letters do not double as they are: খ্খ is written ক্খ. */
const DOUBLED: Record<string, string> = { "র": "রর", "খ": "ক্খ", "ছ": "চ্ছ", "ঘ": "গ্ঘ" };
const PROCLITICS = new Set(["و", "ف", "ب", "ك"]);

type Vowel = "a" | "i" | "u" | "";

interface Unit {
  ch: string;
  vowel: Vowel;
  tanween: boolean;
  shadda: boolean;
  sukun: boolean;
  /** Carries the small alif: a long "a". */
  dagger: boolean;
}

function parse(word: string): Unit[] {
  const units: Unit[] = [];
  for (const c of word) {
    const last = units[units.length - 1];
    if (c === FATHA || c === DAMMA || c === KASRA) {
      if (last) last.vowel = c === FATHA ? "a" : c === KASRA ? "i" : "u";
    } else if (c === FATHATAN || c === DAMMATAN || c === KASRATAN) {
      if (last) Object.assign(last, { vowel: c === FATHATAN ? "a" : c === KASRATAN ? "i" : "u", tanween: true });
    } else if (c === SHADDA) {
      if (last) last.shadda = true;
    } else if (c === SUKUN || c === "\u06E1") {
      if (last) last.sukun = true;
    } else if (c === DAGGER_ALIF) {
      if (last) last.dagger = true;
    } else if (c === MADDA || SILENT_MARK.test(c)) {
      continue;
    } else {
      units.push({ ch: c, vowel: "", tanween: false, shadda: false, sukun: false, dagger: false });
    }
  }
  return units;
}

/** Waqf: how the last letters sound when the reader stops on them. */
function stop(units: Unit[]) {
  const last = units[units.length - 1];
  if (!last) return;
  const before = units[units.length - 2];
  // "-an" becomes a long "aa", whether the mark sits on the alif or on the letter before it.
  if ((ALIFS.has(last.ch) || last.ch === "ى") && (before?.tanween && before.vowel === "a" || last.tanween)) {
    if (before) Object.assign(before, { vowel: "a", tanween: false });
    last.tanween = false;
    last.vowel = "";
    return;
  }
  if (HAMZAS.has(last.ch) && last.tanween && last.vowel === "a") {
    last.tanween = false;
    return;
  }
  // "anta", "aftartu": dropped, the t would be read with a vowel of its own.
  if (last.ch === "ت" && before?.sukun && before.ch !== "ي" && before.ch !== "و") return;
  if (last.ch === "ة") last.ch = "ه";
  if (!["ي", "ی", "و"].includes(last.ch)) last.shadda = false;
  last.vowel = "";
  last.tanween = false;
}

const isLongLetter = (u: Unit | undefined, ch: string) => !!u && u.ch === ch && !u.vowel && !u.shadda && !u.dagger;
const isSilentCarrier = (u: Unit | undefined) => !!u && !u.vowel && !u.shadda && (ALIFS.has(u.ch) || u.ch === "ى");

/** The vowel of units[i], with the letters after it that only lengthen or glide it; returns how many it used. */
function vowelOf(units: Unit[], i: number): { long: boolean; glide: "" | "i" | "o"; used: number } {
  const u = units[i], next = units[i + 1];
  if (u.dagger) return { long: true, glide: "", used: isSilentCarrier(next) ? 1 : 0 };
  if (u.vowel === "a" && !u.tanween) {
    if (isSilentCarrier(next)) return { long: true, glide: "", used: 1 };
    // "ay" and "aw": the y or w closes the syllable.
    if (next && !next.vowel && !next.shadda && !next.dagger && (next.ch === "ي" || next.ch === "و")) {
      return { long: false, glide: next.ch === "ي" ? "i" : "o", used: 1 };
    }
  }
  if (u.vowel === "i" && isLongLetter(next, "ي")) return { long: true, glide: "", used: 1 };
  if (u.vowel === "u" && isLongLetter(next, "و")) {
    return { long: true, glide: "", used: isSilentCarrier(units[i + 2]) ? 2 : 1 };
  }
  return { long: false, glide: "", used: 0 };
}

/** A vowel standing alone, as after a hamza or an 'ain. */
function standing(vowel: Vowel, long: boolean, glide: string) {
  if (vowel === "i") return long ? "ঈ" : "ই";
  if (vowel === "u") return long ? "ঊ" : "উ";
  return glide === "i" ? "আই" : glide === "o" ? "আও" : "আ";
}

/** The vowel sign after a consonant. */
function sign(ch: string, vowel: Vowel, long: boolean, glide: string, opens = false) {
  if (vowel === "i") return long ? "ী" : "ি";
  if (vowel === "u") return long ? "ূ" : "ু";
  if (glide) return glide === "i" ? "াই" : "াও";
  if (long) return "া";
  return vowel === "a" && !(opens && HEAVY.has(ch)) ? "া" : "";
}

/** Letters from units[from] on. `open` says whether a vowel was just sounded. */
function letters(units: Unit[], from: number): string {
  let out = "";
  let open = false;
  let afterI = false;
  let afterU = false;
  for (let i = from; i < units.length; i++) {
    const u = units[i];
    const next = units[i + 1];
    // The article's lam, and any other unvowelled lam, is taken up by a doubled letter after it.
    if (u.ch === "ل" && !u.vowel && !u.shadda && next?.shadda) continue;
    if (ALIFS.has(u.ch) && !u.vowel) {
      open = false;
      continue;
    }
    const { long, glide, used } = vowelOf(units, i);
    const vowel: Vowel = u.dagger ? "a" : u.vowel;
    let piece: string;
    if (HAMZAS.has(u.ch) || ALIFS.has(u.ch)) {
      piece = vowel ? standing(vowel, long || u.ch === "آ", glide) : u.ch === "آ" ? "আ" : "'";
    } else if (u.ch === "ع") {
      piece = vowel ? `'${standing(vowel, long, glide)}` : "'";
      if (u.shadda) piece = `'${piece}`;
    } else if (u.ch === "و") {
      if (!vowel && u.shadda && afterU) {
        out = out.replace(/ু$/, "ূ");
        continue;
      }
      piece = vowel ? (u.shadda ? "ও" : "") + "ওয়" + sign("و", vowel, long, glide) : "ও";
    } else if (u.ch === "ي" || u.ch === "ی") {
      // Stopped on, the doubled ya of "al-'Ali" is just a long i.
      if (!vowel && u.shadda && afterI) {
        out = out.replace(/ি$/, "ী");
        continue;
      }
      const glideIn = u.shadda ? (afterI ? "য়্য" : "ইয়্য") : open ? "য়" : "ইয়";
      piece = vowel ? glideIn + sign("ي", vowel, long, glide) : u.ch === "ی" ? "ী" : "ই";
    } else if (u.ch === "ى") {
      piece = "া";
    } else {
      const base = CONSONANTS[u.ch];
      if (!base) {
        piece = u.ch;
      } else {
        const doubled = u.shadda ? DOUBLED[base] ?? `${base}্${base}` : base;
        piece = doubled + sign(u.ch, vowel, long, glide, out === "");
      }
    }
    out += piece + (u.tanween ? "ন" : "");
    open = !!vowel && !u.tanween;
    afterI = vowel === "i" && !u.tanween;
    afterU = vowel === "u" && !u.tanween;
    i += used;
  }
  return out;
}

/** One word. `joins` is what it hands back to the word before it (the article's sound), when that word runs on. */
function word(units: Unit[], runsOn: boolean): { joins: string; glued: boolean; text: string } {
  if (units[0]) units[0].shadda = false;
  const at = units.findIndex((u, i) =>
    ALIFS.has(u.ch) && !u.vowel && units[i + 1]?.ch === "ل" && !units[i + 1].vowel && !units[i + 1].shadda &&
    (i === 0 || (i === 1 && PROCLITICS.has(units[0].ch))));

  if (at >= 0 && units[at + 2]) {
    const next = units[at + 2];
    const before = at ? letters(units.slice(0, at), 0) : runsOn ? "" : "আ";
    // "Allah": the two lams are one long one.
    if (next.ch === "ل" && next.shadda && units[at + 3]?.ch === "ه") {
      return at === 0 && runsOn ? { joins: "", glued: true, text: letters(units, at + 2) } : { joins: "", glued: false, text: before + letters(units, at + 2) };
    }
    const sun = next.shadda;
    const al = sun ? CONSONANTS[next.ch] ?? "ল" : "ল";
    const rest = letters(sun ? [{ ...next, shadda: false }, ...units.slice(at + 3)] : units.slice(at + 2), 0);
    return at === 0 && runsOn ? { joins: al, glued: false, text: rest } : { joins: "", glued: false, text: `${before}${al}-${rest}` };
  }

  if (runsOn && units[0] && HAMZAS.has(units[0].ch) && units[0].sukun) {
    return { joins: "", glued: true, text: letters(units, 0) };
  }

  // A joining alif that opens a word: silent when the word before runs on, else it takes a helping vowel.
  if (units[0] && ALIFS.has(units[0].ch) && !units[0].vowel) {
    if (runsOn) return { joins: "", glued: true, text: letters(units, 1) };
    const noun = (units[1]?.ch === "س" && units[2]?.ch === "م") || (units[1]?.ch === "ب" && units[2]?.ch === "ن");
    const help = units[1]?.ch === "ل" && units[1].shadda ? "আ" : units[2]?.vowel === "u" && !noun ? "উ" : "ই";
    return { joins: "", glued: false, text: help + letters(units, 1) };
  }

  // "wa-ghfir": the same alif behind "wa", "fa" or "bi" is not sounded.
  if (units.length > 2 && PROCLITICS.has(units[0].ch) && ALIFS.has(units[1].ch) && !units[1].vowel && units[2].sukun) {
    return { joins: "", glued: false, text: letters([units[0]], 0) + letters(units, 2) };
  }

  return { joins: "", glued: false, text: letters(units, 0) };
}

const PUNCTUATION: Record<string, string> = { "،": ",", "؛": ";", "؟": "?", "۔": "।", "﴿": "(", "﴾": ")" };
const SPLIT = /(\s+|[،؛؟۔.,:;!?()\[\]﴿﴾…—\-/*"“”])/;
/** Quranic reading marks are no words; the verse-end sign is a stop. */
const QURAN_STOP = /[\u06D6\u06D7\u06D8\u06DA]/g;
const READING_MARK = /[\u06D6-\u06DC\u06DE-\u06E0\u06E2-\u06E4\u06E7\u06E8\u06EA-\u06ED]/g;

export function banglaPronunciation(arabic: string): string {
  const tokens = arabic.replace(QURAN_STOP, "\u060C").replace(READING_MARK, "").replace(/\u06DD/g, "\u06D4").split(SPLIT).filter(Boolean);
  const isArabic = (t: string) => /[\u0621-\u064A\u0671]/.test(t);
  let out = "";
  /** The last thing written is a word the reader has not stopped after. */
  let runsOn = false;
  /** That word ends in a tanween. */
  let nunation = false;

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (/^\s+$/.test(token)) {
      if (token.includes("\n") && runsOn) {
        out += "।";
        runsOn = false;
      }
      out += " ";
      continue;
    }
    if (!isArabic(token)) {
      out += PUNCTUATION[token] ?? token.replace(/[٠-٩]/g, (d) => String.fromCharCode(0x09e6 + d.charCodeAt(0) - 0x0660));
      runsOn = false;
      continue;
    }
    const units = parse(token);
    // Stopped on when nothing Arabic follows before a mark or the end.
    let j = i + 1;
    while (j < tokens.length && /^[^\S\n]+$/.test(tokens[j])) j++;
    if (j >= tokens.length || !isArabic(tokens[j])) stop(units);

    const { joins, glued, text } = word(units, runsOn);
    if (joins || glued) {
      const before = out.trimEnd().replace(/ী$/, "ি").replace(/ূ$/, "ু");
      out = before + (nunation ? "ি" : "") + joins + (glued ? "" : " ");
    }
    nunation = !!units[units.length - 1]?.tanween || (!!units[units.length - 2]?.tanween && isSilentCarrier(units[units.length - 1]));
    out += text;
    // "ya" is held before the name: "ইয়া আল্লাহ".
    runsOn = token !== "يَا";
  }
  return out.replace(/\s+/g, " ").replace(/ ([,;?।])/g, "$1").trim();
}

/** What is shown under the Arabic: Bangla for a Bangla reader, else the Latin spelling. */
export const pronunciation = (arabic: string, latin: string, lang: string) =>
  lang === "bn" && arabic ? banglaPronunciation(arabic) : latin;
