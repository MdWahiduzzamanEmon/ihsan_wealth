"use client";

import { methodLabel } from "@/lib/display-time";
import { Settings2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { PRAYER_PAGE_TEXTS } from "@/lib/islamic-content";
import { CALCULATION_METHODS } from "@/lib/prayer-times-calc";
import type { AsrJuristic } from "@/lib/prayer-defaults";

interface Props {
  lang: string;
  t: (typeof PRAYER_PAGE_TEXTS)[keyof typeof PRAYER_PAGE_TEXTS];
  method: string;
  setMethod: (method: string) => void;
  asrJuristic: AsrJuristic;
  setAsrJuristic: (asr: AsrJuristic) => void;
}

/** The calculation method and the Asr school. */
export function PrayerSettingsBar({ lang, t, method, setMethod, asrJuristic, setAsrJuristic }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3 print:hidden">
      <div className="flex items-center gap-1.5 text-xs font-medium text-gray-600">
        <Settings2 className="h-3.5 w-3.5" aria-hidden />
        <span>{t.method}</span>
      </div>
      <Select value={method} onValueChange={(v) => v && setMethod(v)}>
        <SelectTrigger aria-label={t.method} className="h-8 text-xs min-w-[180px]">
          <SelectValue>{methodLabel(method, CALCULATION_METHODS[method]?.name ?? method, lang)}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {Object.entries(CALCULATION_METHODS).map(([key, m]) => (
            <SelectItem key={key} value={key}>
              {methodLabel(key, m.name, lang)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="flex items-center gap-1.5 text-xs font-medium text-gray-600 ml-auto sm:ml-0">
        <span>{t.asr}</span>
      </div>
      <div className="flex rounded-lg border border-gray-200 overflow-hidden text-xs">
        {(["standard", "hanafi"] as const).map((school) => (
          <button
            key={school}
            type="button"
            aria-pressed={asrJuristic === school}
            onClick={() => setAsrJuristic(school)}
            className={`px-3 py-1.5 transition-colors ${asrJuristic === school ? "bg-emerald-700 text-white" : "bg-white text-gray-600 hover:bg-gray-50"}`}
          >
            {t[school]}
          </button>
        ))}
      </div>
    </div>
  );
}
