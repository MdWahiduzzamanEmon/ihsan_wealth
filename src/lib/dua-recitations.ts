/**
 * A dua that is a verse of the Quran is heard in a qari's own recitation, not a computer voice.
 * Each part is a verse's file and the second in it where the dua begins (0: with the verse).
 * Every dua listed ends where its verse ends. The seconds come from quran.com's word timings;
 * a changed dua text needs its entry checked.
 */
import { AUDIO_CDN_BASE } from "@/lib/quran-config";

export const DUA_RECITER = "Mishary Alafasy";

const DUA_VERSES: Record<string, [file: string, from: number][]> = {
  "munajat-rabbana-atina": [["002201", 3.29]],
  "munajat-rabbana-la-tuzigh": [["003008", 0]],
  "munajat-rabbi-zidni": [["020114", 14.34]],
  "munajat-rabbana-taqabbal": [["002127", 6.96], ["002128", 16.95]],
  "munajat-rabbi-habli": [["003038", 5.34]],
  "munajat-rabbana-dhalamna": [["007023", 1.06]],
  "munajat-la-ilaha-illa-anta": [["021087", 13.28]],
  "munajat-hasbi-allah": [["009129", 3.15]],
  "munajat-rabbij-alni": [["014040", 0]],
  "munajat-rabbi-awzini": [["027019", 6.45]],
  "friday-kahf-first10": [["018001", 0], ["018002", 0]],
  "friday-surah-kahf-dua": [["018010", 3.96]],
  "friday-surah-mulk-dua": [["067029", 0]],
  "morning-ayatul-kursi": [["002255", 0]],
  "travel-1": [["043013", 13.06], ["043014", 0]],
  "protection-surat-ikhlas": [["112001", 0], ["112002", 0], ["112003", 0], ["112004", 0]],
  "protection-surat-falaq": [["113001", 0], ["113002", 0], ["113003", 0], ["113004", 0], ["113005", 0]],
  "gratitude-general": [["001002", 0]],
  "dua-parents": [["017024", 5.33]],
  "dua-knowledge": [["020114", 14.34]],
  "dua-steadfastness": [["003008", 0]],
  "dua-dunya-akhira": [["002201", 3.29]],
  "forgiveness-parents": [["014041", 0]],
};

export const duaRecitationUrls = (id: string) =>
  DUA_VERSES[id]?.map(([file, from]) => `${AUDIO_CDN_BASE}Alafasy/mp3/${file}.mp3${from ? `#t=${from}` : ""}`);
