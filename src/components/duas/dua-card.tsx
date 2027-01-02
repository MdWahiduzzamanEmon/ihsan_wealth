"use client";

import { pronunciation } from "@/lib/bangla-pronunciation";
import { sourceText } from "@/lib/source-text";
import type { TransLang } from "@/lib/islamic-content";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Dua } from "@/lib/duas-data";
import { Copy, Check, Heart, ChevronDown, ChevronUp, Volume2, VolumeX, Loader2, LogIn } from "lucide-react";
import { staggerItem } from "@/lib/animations";
import { useDuaSpeech } from "@/hooks/use-dua-speech";
import { DUA_RECITER, duaRecitationUrls } from "@/lib/dua-recitations";

const DUA_CARD_TEXTS: Record<string, { loginRequired: string; signIn: string; removeFromFavorites: string; addToFavorites: string; showFull: string; showLess: string; listen: string; stop: string; copy: string }> = {
  en: { loginRequired: "Login required to save favorites", signIn: "Sign in", removeFromFavorites: "Remove from favorites", addToFavorites: "Add to favorites", showFull: "Show full dua", showLess: "Show less", listen: "Listen to dua", stop: "Stop reading", copy: "Copy dua" },
  bn: { loginRequired: "পছন্দ সংরক্ষণ করতে লগইন প্রয়োজন", signIn: "সাইন ইন", removeFromFavorites: "পছন্দ থেকে সরান", addToFavorites: "পছন্দে যোগ করুন", showFull: "পুরো দু'আ দেখুন", showLess: "ছোট করুন", listen: "দু'আ শুনুন", stop: "থামান", copy: "দু'আ কপি করুন" },
  ur: { loginRequired: "پسندیدہ محفوظ کرنے کے لیے لاگ ان ضروری ہے", signIn: "سائن ان", removeFromFavorites: "پسندیدہ سے ہٹائیں", addToFavorites: "پسندیدہ میں شامل کریں", showFull: "پوری دعا دیکھیں", showLess: "کم دکھائیں", listen: "دعا سنیں", stop: "روکیں", copy: "دعا کاپی کریں" },
  ar: { loginRequired: "يتطلب تسجيل الدخول لحفظ المفضلة", signIn: "تسجيل الدخول", removeFromFavorites: "إزالة من المفضلة", addToFavorites: "إضافة إلى المفضلة", showFull: "عرض الدعاء كاملًا", showLess: "عرض أقل", listen: "استمع إلى الدعاء", stop: "إيقاف", copy: "نسخ الدعاء" },
  tr: { loginRequired: "Favorilere kaydetmek icin giris gerekli", signIn: "Giris Yap", removeFromFavorites: "Favorilerden kaldir", addToFavorites: "Favorilere ekle", showFull: "Duanın tamamını göster", showLess: "Daha az göster", listen: "Duayı dinle", stop: "Durdur", copy: "Duayı kopyala" },
  ms: { loginRequired: "Log masuk diperlukan untuk menyimpan kegemaran", signIn: "Log Masuk", removeFromFavorites: "Buang dari kegemaran", addToFavorites: "Tambah ke kegemaran", showFull: "Lihat doa penuh", showLess: "Tunjuk kurang", listen: "Dengar doa", stop: "Berhenti", copy: "Salin doa" },
  id: { loginRequired: "Login diperlukan untuk menyimpan favorit", signIn: "Masuk", removeFromFavorites: "Hapus dari favorit", addToFavorites: "Tambah ke favorit", showFull: "Lihat doa lengkap", showLess: "Tampilkan lebih sedikit", listen: "Dengarkan doa", stop: "Berhenti", copy: "Salin doa" },
};

interface DuaCardProps {
  dua: Dua;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => Promise<"login-required" | void>;
  lang?: string;
}

const COLLAPSE_THRESHOLD = 200;

export function DuaCard({ dua, isFavorite, onToggleFavorite, lang }: DuaCardProps) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const { speak, speaking, loading: loadingVoice } = useDuaSpeech(dua.id, dua.arabic);
  const dt = DUA_CARD_TEXTS[lang || "en"] || DUA_CARD_TEXTS.en;

  const translationText = (lang && dua.translations?.[lang]) || dua.translation;
  const isLong = dua.arabic.length > COLLAPSE_THRESHOLD;
  const showFull = !isLong || expanded;
  const say = pronunciation(dua.arabic, dua.transliteration, lang ?? "en");
  const source = sourceText(dua.source, lang ?? "en");

  const handleCopy = async () => {
    const text = `${dua.arabic}\n\n${say}\n\n${translationText}\n\n— ${source}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleToggleFavorite = async () => {
    const result = await onToggleFavorite(dua.id);
    if (result === "login-required") {
      setShowLoginPrompt(true);
      setTimeout(() => setShowLoginPrompt(false), 4000);
    }
  };

  return (
    <motion.div variants={staggerItem}>
      <Card className="group relative overflow-hidden border border-emerald-100 bg-white hover:shadow-lg hover:shadow-emerald-100/50 transition-shadow duration-300">
        {/* Top accent bar */}
        <div className="h-1 bg-gradient-to-r from-emerald-500 via-amber-400 to-emerald-500" />

        <CardContent className="p-5 sm:p-6">
          {dua.note && (
            <p className="mb-2 text-center text-xs font-medium text-emerald-800">{dua.note[(lang || "en") as TransLang]}</p>
          )}

          {/* Arabic text */}
          <div className="relative">
            <p
              className={cn(
                "font-arabic text-2xl sm:text-3xl leading-[2.4] text-center text-gray-800",
                "bg-gradient-to-br from-emerald-900 via-emerald-800 to-amber-900 bg-clip-text text-transparent",
                !showFull && "line-clamp-3"
              )}
              dir="rtl"
            >
              {dua.arabic}
            </p>

            {isLong && !expanded && (
              <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white to-transparent" />
            )}
          </div>

          {/* Expand / Collapse for long duas */}
          {isLong && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-1 mx-auto mt-1 text-xs text-emerald-700 hover:text-emerald-800 transition-colors"
            >
              {expanded ? (
                <>
                  {dt.showLess} <ChevronUp className="h-3 w-3" />
                </>
              ) : (
                <>
                  {dt.showFull} <ChevronDown className="h-3 w-3" />
                </>
              )}
            </button>
          )}

          {/* Decorative divider */}
          <div className="flex items-center gap-3 my-4">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-amber-300/50 to-transparent" />
            <span className="text-amber-400/60 text-xs font-arabic">&#10022;</span>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-amber-300/50 to-transparent" />
          </div>

          {/* Transliteration */}
          <p className="text-sm italic text-gray-500 leading-relaxed text-center mb-3">
            {say}
          </p>

          {/* Translation */}
          <p className="text-sm text-gray-700 leading-relaxed text-center">
            &ldquo;{translationText}&rdquo;
          </p>

          {/* Footer: source + actions */}
          <div className="mt-4 flex items-center justify-between">
            {/* Source badge */}
            <span className="inline-block rounded-full bg-emerald-50 border border-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
              {source}
            </span>
            {duaRecitationUrls(dua.id) && <span className="mx-2 text-[11px] text-gray-500">{DUA_RECITER}</span>}

            {/* Action buttons */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => speak(dua.id)}
                className={cn(
                  "rounded-full p-2 transition-colors",
                  speaking
                    ? "text-emerald-700 bg-emerald-50"
                    : "text-gray-500 hover:text-emerald-700 hover:bg-emerald-50"
                )}
                aria-label={speaking ? dt.stop : dt.listen}
                title={speaking ? dt.stop : dt.listen}
              >
                {loadingVoice ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : speaking ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
              <button
                onClick={handleCopy}
                className="rounded-full p-2 text-gray-500 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
                aria-label={dt.copy}
                title={dt.copy}
              >
                {copied ? (
                  <Check className="h-4 w-4 text-emerald-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
              <div className="relative">
                <button
                  onClick={handleToggleFavorite}
                  className={cn(
                    "rounded-full p-2 transition-colors",
                    isFavorite
                      ? "text-rose-500 hover:bg-rose-50"
                      : "text-gray-500 hover:text-rose-500 hover:bg-rose-50"
                  )}
                  aria-label={isFavorite ? dt.removeFromFavorites : dt.addToFavorites}
                  title={isFavorite ? dt.removeFromFavorites : dt.addToFavorites}
                >
                  <Heart
                    className={cn("h-4 w-4", isFavorite && "fill-rose-500")}
                  />
                </button>

                {/* Login required tooltip */}
                <AnimatePresence>
                  {showLoginPrompt && (
                    <motion.div
                      initial={{ opacity: 0, y: 4, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.95 }}
                      className="absolute bottom-full right-0 mb-2 z-50"
                    >
                      <div className="rounded-xl bg-gray-900 text-white shadow-xl px-4 py-3 text-xs whitespace-nowrap">
                        <p className="font-medium mb-1.5">{dt.loginRequired}</p>
                        <Link
                          href="/auth/login"
                          className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-emerald-500 transition-colors"
                        >
                          <LogIn className="h-3 w-3" />
                          {dt.signIn}
                        </Link>
                        <div className="absolute -bottom-1 right-4 h-2 w-2 rotate-45 bg-gray-900" />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
