"use client";

import { useMemo } from "react";
import { ChatPanel } from "./chat-panel";
import { buildZakatSummary } from "@/lib/chat/build-zakat-summary";
import { LANG_TO_CURRENCY } from "@/lib/chat/constants";
import { useMetalPrices } from "@/hooks/use-metal-prices";
import type { TransLang } from "@/lib/islamic-content";
import type { ZakatFormData } from "@/types/zakat";

/** What is inside the floating assistant once it is open. */
export function ChatDrawerContents({ lang, formData, onClose }: { lang: TransLang; formData: ZakatFormData; onClose: () => void }) {
  const zakatSummary = useMemo(() => buildZakatSummary(formData), [formData]);
  const { prices: metalPrices } = useMetalPrices(LANG_TO_CURRENCY[lang] || "BDT");
  return <ChatPanel lang={lang} zakatSummary={zakatSummary} metalPrices={metalPrices} onClose={onClose} />;
}
