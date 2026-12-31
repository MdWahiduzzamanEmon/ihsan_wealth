"use client";

import { useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import { EID_PAGE_TEXTS } from "@/lib/eid-content";
import type { TransLang } from "@/lib/islamic-content";
import { useArabicSpeech } from "@/hooks/use-arabic-speech";
import { useDuaVoice } from "@/hooks/use-dua-speech";
import { recitedUrls } from "@/lib/arabic-voices";

interface EidTakbeerPlayerProps {
  lang: TransLang;
}

const TAKBEER_TEXT = "الله أكبر، الله أكبر، لا إله إلا الله، الله أكبر، الله أكبر، ولله الحمد";

export function EidTakbeerPlayer({ lang }: EidTakbeerPlayerProps) {
  const t = EID_PAGE_TEXTS[lang];
  const [voice] = useDuaVoice();
  const takesFor = useCallback(() => [recitedUrls(voice, TAKBEER_TEXT)], [voice]);
  const { speak, speaking: isPlaying, loading: isLoading } = useArabicSpeech({ takesFor });
  // The same text again stops it.
  const handleToggle = () => speak(TAKBEER_TEXT);

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isLoading}
      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-amber-200/80 text-xs font-medium hover:bg-white/20 transition-all disabled:opacity-50"
      title={isPlaying ? t.pauseTakbeer : t.playTakbeer}
    >
      <AnimatePresence mode="wait">
        {isPlaying ? (
          <motion.div
            key="playing"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            className="flex items-center gap-1"
          >
            <VolumeX className="h-3.5 w-3.5" />
            <div className="flex items-end gap-[2px] h-3">
              {[0, 1, 2, 3].map((i) => (
                <motion.div
                  key={i}
                  className="w-[2px] bg-amber-300 rounded-full"
                  animate={{ height: ["4px", "12px", "6px", "10px", "4px"] }}
                  transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
                />
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="paused"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
          >
            <Volume2 className="h-3.5 w-3.5" />
          </motion.div>
        )}
      </AnimatePresence>
      <span>{isPlaying ? t.pauseTakbeer : t.playTakbeer}</span>
    </button>
  );
}
