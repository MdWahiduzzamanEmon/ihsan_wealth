"use client";

import { pronunciation } from "@/lib/bangla-pronunciation";
import { Pager, usePaged } from "@/components/ui/custom/pager";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Search, BookOpen, Star, Volume2, Loader2 } from "lucide-react";
import { fadeIn } from "@/lib/animations";
import { ALLAH_NAME, ASMA_UL_HUSNA } from "@/lib/asma-ul-husna-data";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { getLangFromCountry, type TransLang } from "@/lib/islamic-content";
import type { ZakatFormData } from "@/types/zakat";
import { DEFAULT_FORM_DATA } from "@/types/zakat";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { BismillahBanner } from "@/components/islamic/bismillah-banner";
import { useNameSpeech } from "@/hooks/use-name-speech";
import { useRecital } from "@/hooks/use-recital";
import { useFloatingOffset } from "@/hooks/use-floating-offset";
import { RecitalBar } from "@/components/names/recital-bar";

const PAGE_TEXTS: Record<TransLang, {
  title: string;
  subtitle: string;
  searchPlaceholder: string;
  meaning: string;
  noResults: string;
  quranRef: string;
}> = {
  en: { title: "99 Names of Allah", subtitle: "أسماء الله الحسنى — The Most Beautiful Names", searchPlaceholder: "Search by name or meaning...", meaning: "Meaning", noResults: "No names found matching your search.", quranRef: "Quran Reference" },
  bn: { title: "আল্লাহর ৯৯ নাম", subtitle: "أسماء الله الحسنى — সর্বোত্তম নামসমূহ", searchPlaceholder: "নাম বা অর্থ দিয়ে খুঁজুন...", meaning: "অর্থ", noResults: "আপনার অনুসন্ধানের সাথে কোনো নাম মেলেনি।", quranRef: "কুরআন রেফারেন্স" },
  ur: { title: "اللہ کے ۹۹ نام", subtitle: "أسماء الله الحسنى — خوبصورت ترین نام", searchPlaceholder: "نام یا معنی سے تلاش کریں...", meaning: "معنی", noResults: "آپ کی تلاش سے کوئی نام نہیں ملا۔", quranRef: "قرآنی حوالہ" },
  ar: { title: "أسماء الله الحسنى", subtitle: "الأسماء الحسنى — تسعة وتسعون اسمًا", searchPlaceholder: "ابحث بالاسم أو المعنى...", meaning: "المعنى", noResults: "لم يتم العثور على أسماء مطابقة لبحثك.", quranRef: "المرجع القرآني" },
  tr: { title: "Allah'ın 99 İsmi", subtitle: "أسماء الله الحسنى — En Güzel İsimler", searchPlaceholder: "İsim veya anlam ile arayın...", meaning: "Anlam", noResults: "Aramanızla eşleşen isim bulunamadı.", quranRef: "Kur'an Referansı" },
  ms: { title: "99 Nama Allah", subtitle: "أسماء الله الحسنى — Nama-Nama Terindah", searchPlaceholder: "Cari mengikut nama atau makna...", meaning: "Makna", noResults: "Tiada nama ditemui sepadan dengan carian anda.", quranRef: "Rujukan Al-Quran" },
  id: { title: "99 Nama Allah", subtitle: "أسماء الله الحسنى — Nama-Nama Terindah", searchPlaceholder: "Cari berdasarkan nama atau makna...", meaning: "Makna", noResults: "Tidak ada nama yang cocok dengan pencarian Anda.", quranRef: "Referensi Al-Quran" },
};

const PAGE_SIZE = 25;
const NAME_WORDS = ASMA_UL_HUSNA.map((n) => n.arabic);

export default function NinetyNineNamesPage() {
  const [formData] = useLocalStorage<ZakatFormData>("zakat-calculator-data", DEFAULT_FORM_DATA);
  const countryCode = formData.country;
  const lang = getLangFromCountry(countryCode) as TransLang;
  const isRTL = lang === "ar" || lang === "ur";
  const t = PAGE_TEXTS[lang];

  const [search, setSearch] = useState("");
  const [highlightId, setHighlightId] = useState<number | null>(null);
  const { speak, stop, current, speaking, loading, voice, setVoice } = useNameSpeech();
  const recital = useRecital(NAME_WORDS, speak, stop);
  const recited = ASMA_UL_HUSNA[recital.index];
  useFloatingOffset(true, "9rem");


  /** A tap on one name takes over from the list. */
  const sayOne = (arabic: string) => {
    recital.pause();
    if (current !== arabic) speak(arabic);
  };

  // A link to one name (#name-30), on arriving or while here.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const follow = () => {
      const id = Number(window.location.hash.match(/^#name-(\d+)$/)?.[1]);
      if (!id) return;
      setHighlightId(id);
      timer = setTimeout(() => document.getElementById(`name-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 300);
    };
    follow();
    window.addEventListener("hashchange", follow);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("hashchange", follow);
    };
  }, []);

  const filtered = search.trim()
    ? ASMA_UL_HUSNA.filter((n) => {
        const q = search.toLowerCase();
        return (
          n.transliteration.toLowerCase().includes(q) ||
          pronunciation(n.arabic, "", lang).includes(q) ||
          n.meaning[lang].toLowerCase().includes(q) ||
          n.meaning.en.toLowerCase().includes(q) ||
          n.arabic.includes(search)
        );
      })
    : ASMA_UL_HUSNA;
  const { page, pages, go, onPage } = usePaged(filtered, PAGE_SIZE, search);
  const pageOf = (id: number) => Math.ceil(id / PAGE_SIZE);

  // The recital and a link to one name turn to the page it is on, once each time either moves.
  const reciting = recital.playing ? recited.id : null;
  const [turned, setTurned] = useState<{ link: number | null; reciting: number | null }>({ link: null, reciting: null });
  if (turned.link !== highlightId || turned.reciting !== reciting) {
    const target = turned.reciting !== reciting ? reciting : highlightId;
    setTurned({ link: highlightId, reciting });
    if (target && !search) go(pageOf(target));
  }

  // Keep the name being said on screen.
  useEffect(() => {
    if (!recital.playing) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(`name-${recited.id}`)?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" });
  }, [recital.playing, recited.id, page]);

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-emerald-50/30 via-white to-amber-50/20" dir={isRTL ? "rtl" : undefined}>
      <BismillahBanner countryCode={countryCode} />
      <Header countryCode={countryCode} />
      <main className="flex-1">
        {/* Hero */}
        <motion.div
          variants={fadeIn}
          initial="initial"
          animate="animate"
          className="mx-auto max-w-5xl px-4 pt-6 pb-4 text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-100 px-3 py-1 mb-3">
            <Star className="h-3 w-3 text-emerald-700" />
            <span className="font-arabic text-emerald-700 text-xs">أسماء الله الحسنى</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">{t.title}</h1>
          <p className="text-sm text-gray-500 font-arabic">{t.subtitle}</p>
        </motion.div>

        {/* Search */}
        <div className="mx-auto max-w-5xl px-4 mb-6">
          <div className="relative max-w-md mx-auto">
            <Search className={`absolute top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 ${isRTL ? "right-3" : "left-3"}`} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              className={`w-full rounded-xl border border-gray-200 bg-white py-2.5 text-sm text-gray-700 placeholder:text-gray-500 focus:border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-100 ${isRTL ? "pr-10 pl-4" : "pl-10 pr-4"}`}
            />
          </div>
        </div>

        {/* The name the others describe */}
        <div className="mx-auto max-w-md px-4 mb-6">
          <button
            type="button"
            onClick={() => sayOne(ALLAH_NAME.arabic)}
            aria-pressed={current === ALLAH_NAME.arabic}
            className="w-full rounded-2xl border border-amber-200 bg-amber-50/60 px-4 py-4 text-center transition-colors hover:border-amber-300 aria-pressed:ring-2 aria-pressed:ring-amber-300"
          >
            <span className="font-arabic block text-4xl text-emerald-900" dir="rtl" lang="ar">{ALLAH_NAME.arabic}</span>
            <span className="mt-1 block text-sm font-semibold text-amber-800">{pronunciation(ALLAH_NAME.arabic, ALLAH_NAME.transliteration, lang)}</span>
            <span className="mt-1 block text-xs text-gray-600">{ALLAH_NAME.shortDescription[lang]}</span>
          </button>
        </div>

        {/* Names Grid */}
        <div id="names-list" className="mx-auto max-w-5xl scroll-mt-20 px-4 pb-8">
          {filtered.length === 0 ? (
            <p className="text-center text-sm text-gray-500 py-12">{t.noResults}</p>
          ) : (
            <div key={page} className="page-enter grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filtered.map((name, index) => {
                const isActive = current === name.arabic || (recital.playing && recited.id === name.id);
                const isLoading = current === name.arabic && loading;
                const isSpeaking = current === name.arabic && speaking;
                return (
                <div
                  key={name.id}
                  id={`name-${name.id}`}
                  hidden={!onPage(index)}
                  onClick={() => sayOne(name.arabic)}
                  className={`group rounded-xl border bg-white p-4 sm:p-5 transition-all duration-300 cursor-pointer scroll-mb-32 hover:shadow-md hover:border-emerald-200 ${
                    highlightId === name.id
                      ? "border-emerald-400 ring-2 ring-emerald-100 shadow-md"
                      : isActive
                      ? "border-emerald-300 ring-2 ring-emerald-100 shadow-sm"
                      : "border-gray-100"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {/* Number badge */}
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold border transition-colors ${
                      isActive ? "bg-emerald-700 text-white border-emerald-600" : "bg-emerald-50 text-emerald-700 border-emerald-100"
                    }`}>
                      {name.id}
                    </div>

                    <div className="flex-1 min-w-0">
                      {/* Arabic name + speak button */}
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-arabic text-2xl transition-colors leading-tight ${isActive ? "text-emerald-700" : "text-gray-800 group-hover:text-emerald-700"}`}
                          dir="rtl"
                        >
                          {name.arabic}
                        </span>
                        {/* The card's click bubbles up from here, so the button needs none of its own; it makes the card usable by keyboard. */}
                        <button type="button" className="shrink-0 rounded-full p-1.5" aria-label={pronunciation(name.arabic, name.transliteration, lang)} aria-pressed={isActive}>
                          {isLoading ? (
                            <Loader2 className="h-3.5 w-3.5 text-emerald-500 animate-spin" />
                          ) : (
                            <Volume2 className={`h-3.5 w-3.5 transition-all ${isSpeaking ? "text-emerald-700 opacity-100" : "text-emerald-500 opacity-60 group-hover:opacity-100"}`} />
                          )}
                        </button>
                      </div>

                      {/* Transliteration */}
                      <div className="text-sm font-semibold text-amber-700 mt-0.5">
                        {pronunciation(name.arabic, name.transliteration, lang)}
                      </div>

                      {/* Meaning */}
                      <div className="text-xs font-medium text-gray-600 mt-1">
                        {name.meaning[lang]}
                      </div>

                      {/* Description */}
                      <p className="text-[11px] text-gray-500 mt-2 leading-relaxed">
                        {name.shortDescription[lang]}
                      </p>

                      {/* Quran reference */}
                      {name.quranReference && (
                        <div className="mt-2 inline-flex items-center gap-1 text-[10px] text-emerald-700 bg-emerald-50 rounded-full px-2 py-0.5">
                          <BookOpen className="h-2.5 w-2.5" />
                          <span>{t.quranRef}: {name.quranReference}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
              })}
            </div>
          )}
          <Pager page={page} pages={pages} go={go} topId="names-list" />
          <RecitalBar
            recital={{ ...recital, play: () => { setSearch(""); recital.play(); } }}
            total={ASMA_UL_HUSNA.length}
            name={recited.arabic}
            listening={current === null}
            voice={voice}
            onVoice={setVoice}
            lang={lang}
          />
          <p className="mt-3 text-center text-[11px] text-gray-500">
            Mohammed Sadiq:{" "}
            <a className="underline" href="https://commons.wikimedia.org/wiki/User:Sadiqmmm" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>,{" "}
            <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>
          </p>
        </div>
      </main>
      <Footer countryCode={countryCode} />
    </div>
  );
}
