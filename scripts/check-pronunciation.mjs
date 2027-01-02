// The Bangla a reader is given for well-known words. Run it after a change to the converter:
//   node scripts/check-pronunciation.mjs      (Node 22.18 or later)
import assert from "node:assert/strict";
import { banglaPronunciation } from "../src/lib/bangla-pronunciation.ts";

const CASES = [
  ["اللَّهُمَّ بَارِكْ لَنَا فِي رَجَبَ وَشَعْبَانَ، وَبَلِّغْنَا رَمَضَانَ", "আল্লাহুম্মা বারিক লানা ফী রজাবা ওয়াশা'বান, ওয়াবাল্লিগনা রমাদান"],
  ["صِرَاطَ الَّذِينَ", "ছিরাতাল্লাযীন"],
  ["وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ", "ওয়ারাহমাতুল্লাহি ওয়াবারাকাতুহ"],
  ["بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", "বিসমিল্লাহির রহমানির রহীম"],
  ["وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ", "ওয়ালাম ইয়াকুন লাহু কুফুওয়ান আহাদ"],
  ["لَا إِلَٰهَ إِلَّا أَنْتَ", "লা ইলাহা ইল্লা আনতা"],
  ["الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ", "আল-হামদু লিল্লাহি রব্বিল 'আলামীন"],
];

for (const [arabic, bangla] of CASES) assert.equal(banglaPronunciation(arabic).normalize("NFC"), bangla.normalize("NFC"), arabic);
console.log("ok", CASES.length);
