"use client";

import { sourceText } from "@/lib/source-text";
import { say } from "@/lib/bn-ui";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Copy, Check, Heart, Share2, LogIn } from "lucide-react";
import { staggerItem } from "@/lib/animations";
import type { Hadith } from "@/lib/hadith-data";
import type { TransLang } from "@/lib/islamic-content";
import { HADITH_TEXTS } from "@/lib/hadith-data";

interface HadithCardProps {
  hadith: Hadith;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => Promise<"login-required" | void>;
  lang: TransLang;
  isHighlighted?: boolean;
}

export function HadithCard({ hadith, isFavorite, onToggleFavorite, lang, isHighlighted }: HadithCardProps) {
  const [copied, setCopied] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const t = HADITH_TEXTS[lang];
  const translation = hadith.translations[lang] || hadith.translations.en;

  const getFullText = () =>
    `${hadith.arabic}\n\n"${translation}"\n\n— ${say(hadith.narrator, lang)}\n📖 ${sourceText(hadith.source, lang)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getFullText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleShare = async () => {
    if ("share" in navigator) {
      try {
        await navigator.share({ title: t.todaysHadith, text: getFullText() });
        return;
      } catch {}
    }
    handleCopy();
  };

  const handleToggleFavorite = async () => {
    const result = await onToggleFavorite(hadith.id);
    if (result === "login-required") {
      setShowLoginPrompt(true);
      setTimeout(() => setShowLoginPrompt(false), 4000);
    }
  };

  return (
    <motion.div variants={staggerItem}>
      <Card className={cn(
        "group relative overflow-hidden border bg-white hover:shadow-lg transition-shadow duration-300",
        isHighlighted
          ? "border-amber-300 shadow-amber-100/50 ring-1 ring-amber-200"
          : "border-emerald-100 hover:shadow-emerald-100/50"
      )}>
        {/* Top accent bar */}
        <div className={cn(
          "h-1 bg-gradient-to-r",
          isHighlighted
            ? "from-amber-400 via-emerald-500 to-amber-400"
            : "from-emerald-500 via-amber-400 to-emerald-500"
        )} />

        <CardContent className="p-5 sm:p-6">
          {/* Arabic text */}
          <p
            className="font-arabic text-2xl sm:text-3xl leading-[2.4] text-center bg-gradient-to-br from-emerald-900 via-emerald-800 to-amber-900 bg-clip-text text-transparent"
            dir="rtl"
          >
            {hadith.arabic}
          </p>

          {/* Decorative divider */}
          <div className="flex items-center gap-3 my-4">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-amber-300/50 to-transparent" />
            <span className="text-amber-400/60 text-xs font-arabic">&#10022;</span>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-amber-300/50 to-transparent" />
          </div>

          {/* Translation */}
          <p className="text-sm text-gray-700 leading-relaxed text-center">
            &ldquo;{translation}&rdquo;
          </p>

          {/* Narrator & Source */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="inline-block rounded-full bg-emerald-50 border border-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
              {say(hadith.narrator, lang)}
            </span>
            <span className="inline-block rounded-full bg-amber-50 border border-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-700">
              {sourceText(hadith.source, lang)}
            </span>
          </div>

          {/* Action buttons */}
          <div className="mt-4 flex items-center justify-center gap-1 relative">
            <button
              onClick={handleShare}
              className="rounded-full p-2 text-gray-500 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
              aria-label={t.share}
              title={t.share}
            >
              <Share2 className="h-4 w-4" />
            </button>
            <button
              onClick={handleCopy}
              className="rounded-full p-2 text-gray-500 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
              aria-label={t.copy}
              title={t.copy}
            >
              {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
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
                aria-label={isFavorite ? t.removeFromFavorites : t.addToFavorites}
              >
                <Heart className={cn("h-4 w-4", isFavorite && "fill-rose-500")} />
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
                      <p className="font-medium mb-1.5">{t.loginRequired}</p>
                      <Link
                        href="/auth/login"
                        className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-emerald-500 transition-colors"
                      >
                        <LogIn className="h-3 w-3" />
                        {t.signIn}
                      </Link>
                      <div className="absolute -bottom-1 right-4 h-2 w-2 rotate-45 bg-gray-900" />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
