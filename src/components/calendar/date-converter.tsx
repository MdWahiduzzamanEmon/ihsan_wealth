"use client";

import { dateText, hijriMonthText, yearText, namesInArabic } from "@/lib/date-text";
import { dailyNumber } from "@/lib/daily-report-texts";
import type { TransLang } from "@/lib/islamic-content";
import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { ArrowRightLeft, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  gregorianToHijri,
  hijriToGregorian,
  getHijriMonthName,
  type HijriDate,
} from "@/lib/hijri-utils";
import { NumberField, numberText } from "@/components/ui/custom/number-field";

const TEXTS: Record<TransLang, { title: string; toHijri: string; toGregorian: string; pickGregorian: string; convert: string; hijriDate: string; enterHijri: string; day: string; month: string; year: string; gregorianDate: string; gregorianInput: string }> = {
  en: { title: "Date Converter", toHijri: "Gregorian to Hijri", toGregorian: "Hijri to Gregorian", pickGregorian: "Select Gregorian Date", convert: "Convert", hijriDate: "Hijri Date", enterHijri: "Enter Hijri Date", day: "Day", month: "Month", year: "Year", gregorianDate: "Gregorian Date", gregorianInput: "Gregorian date" },
  bn: { title: "তারিখ রূপান্তর", toHijri: "ইংরেজি থেকে হিজরি", toGregorian: "হিজরি থেকে ইংরেজি", pickGregorian: "ইংরেজি তারিখ বেছে নিন", convert: "রূপান্তর করুন", hijriDate: "হিজরি তারিখ", enterHijri: "হিজরি তারিখ লিখুন", day: "দিন", month: "মাস", year: "বছর", gregorianDate: "ইংরেজি তারিখ", gregorianInput: "ইংরেজি তারিখ" },
  ur: { title: "تاریخ تبدیل کریں", toHijri: "عیسوی سے ہجری", toGregorian: "ہجری سے عیسوی", pickGregorian: "عیسوی تاریخ منتخب کریں", convert: "تبدیل کریں", hijriDate: "ہجری تاریخ", enterHijri: "ہجری تاریخ درج کریں", day: "دن", month: "مہینہ", year: "سال", gregorianDate: "عیسوی تاریخ", gregorianInput: "عیسوی تاریخ" },
  ar: { title: "محوّل التاريخ", toHijri: "من الميلادي إلى الهجري", toGregorian: "من الهجري إلى الميلادي", pickGregorian: "اختر التاريخ الميلادي", convert: "حوّل", hijriDate: "التاريخ الهجري", enterHijri: "أدخل التاريخ الهجري", day: "اليوم", month: "الشهر", year: "السنة", gregorianDate: "التاريخ الميلادي", gregorianInput: "التاريخ الميلادي" },
  tr: { title: "Tarih Çevirici", toHijri: "Miladiden Hicriye", toGregorian: "Hicriden Miladiye", pickGregorian: "Miladi tarih seçin", convert: "Çevir", hijriDate: "Hicri Tarih", enterHijri: "Hicri tarih girin", day: "Gün", month: "Ay", year: "Yıl", gregorianDate: "Miladi Tarih", gregorianInput: "Miladi tarih" },
  ms: { title: "Penukar Tarikh", toHijri: "Masihi ke Hijrah", toGregorian: "Hijrah ke Masihi", pickGregorian: "Pilih tarikh Masihi", convert: "Tukar", hijriDate: "Tarikh Hijrah", enterHijri: "Masukkan tarikh Hijrah", day: "Hari", month: "Bulan", year: "Tahun", gregorianDate: "Tarikh Masihi", gregorianInput: "Tarikh Masihi" },
  id: { title: "Konversi Tanggal", toHijri: "Masehi ke Hijriah", toGregorian: "Hijriah ke Masehi", pickGregorian: "Pilih tanggal Masehi", convert: "Konversi", hijriDate: "Tanggal Hijriah", enterHijri: "Masukkan tanggal Hijriah", day: "Hari", month: "Bulan", year: "Tahun", gregorianDate: "Tanggal Masehi", gregorianInput: "Tanggal Masehi" },
};

interface DateConverterProps {
  lang: TransLang;
  adjustment?: number;
}

export function DateConverter({ lang, adjustment = 0 }: DateConverterProps) {
  const t = TEXTS[lang];
  // Gregorian -> Hijri
  const [gregorianInput, setGregorianInput] = useState("");
  const [hijriResult, setHijriResult] = useState<HijriDate | null>(null);

  // Hijri -> Gregorian
  const [hijriDay, setHijriDay] = useState("");
  const [hijriMonth, setHijriMonth] = useState("");
  const [hijriYear, setHijriYear] = useState("");
  const [gregorianResult, setGregorianResult] = useState<Date | null>(null);

  const [activeDirection, setActiveDirection] = useState<"g2h" | "h2g">("g2h");

  const convertGregorianToHijri = useCallback(() => {
    if (!gregorianInput) return;
    try {
      // Noon on the typed day; a bare date would be read as UTC and slip a day west of it.
      const date = new Date(`${gregorianInput}T12:00:00`);
      if (isNaN(date.getTime())) return;
      const hijri = gregorianToHijri(date, adjustment);
      setHijriResult(hijri);
    } catch {
      // Invalid date
    }
  }, [gregorianInput, adjustment]);

  const convertHijriToGregorian = useCallback(() => {
    const d = parseInt(hijriDay);
    const m = parseInt(hijriMonth);
    const y = parseInt(hijriYear);
    if (!d || !m || !y || m < 1 || m > 12 || d < 1 || d > 30) return;
    try {
      const gDate = hijriToGregorian({ year: y, month: m, day: d }, adjustment);
      setGregorianResult(gDate);
    } catch {
      // Invalid date
    }
  }, [hijriDay, hijriMonth, hijriYear, adjustment]);

  return (
    <div className="w-full">
      <div className="flex items-center gap-2 mb-5">
        <ArrowRightLeft className="h-5 w-5 text-emerald-700" />
        <h2 className="text-lg font-semibold text-emerald-900">{t.title}</h2>
      </div>

      {/* Direction toggle */}
      <div className="flex gap-2 mb-5">
        <Button
          variant={activeDirection === "g2h" ? "default" : "outline"}
          size="sm"
          onClick={() => setActiveDirection("g2h")}
          className={
            activeDirection === "g2h"
              ? "bg-emerald-700 hover:bg-emerald-800 text-white"
              : "text-emerald-700 border-emerald-200 hover:bg-emerald-50"
          }
        >
          {t.toHijri}
        </Button>
        <Button
          variant={activeDirection === "h2g" ? "default" : "outline"}
          size="sm"
          onClick={() => setActiveDirection("h2g")}
          className={
            activeDirection === "h2g"
              ? "bg-emerald-700 hover:bg-emerald-800 text-white"
              : "text-emerald-700 border-emerald-200 hover:bg-emerald-50"
          }
        >
          {t.toGregorian}
        </Button>
      </div>

      <motion.div
        key={activeDirection}
        initial={{ y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {activeDirection === "g2h" ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-white p-4">
              <label className="text-sm font-medium text-emerald-800 block mb-2">
                {t.pickGregorian}
              </label>
              <div className="flex gap-2">
                <Input
                  type="date"
                  aria-label={t.gregorianInput}
                  value={gregorianInput}
                  onChange={(e) => setGregorianInput(e.target.value)}
                  className="flex-1 border-emerald-200 focus-visible:border-emerald-400 focus-visible:ring-emerald-200"
                />
                <Button
                  onClick={convertGregorianToHijri}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white shrink-0"
                >
                  {t.convert}
                </Button>
              </div>
            </div>

            {hijriResult && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-xl border border-amber-200 bg-gradient-to-br from-amber-50 to-emerald-50 p-5 text-center"
              >
                <p className="text-xs text-amber-700 font-medium uppercase tracking-wider mb-2">
                  {t.hijriDate}
                </p>
                <p className="font-arabic text-2xl text-emerald-900 mb-1">
                  {getHijriMonthName(hijriResult.month).arabic}
                </p>
                <p className="text-3xl font-bold text-emerald-800">
                  <bdi dir="auto">
                  {dailyNumber(lang)(hijriResult.day)}{" "}
                  <span className="text-lg font-normal text-emerald-700">
                    {hijriMonthText(hijriResult.month, lang)}
                  </span>{" "}
                  {yearText(hijriResult.year, lang)}
                  </bdi>
                </p>
              </motion.div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-white p-4">
              <label className="text-sm font-medium text-emerald-800 block mb-2">
                {t.enterHijri}
              </label>
              <div className="grid grid-cols-3 gap-2 mb-3">
                <div>
                  <label htmlFor="hijri-day" className="text-xs text-gray-500 block mb-1">{t.day}</label>
                  <NumberField
                    id="hijri-day"
                    placeholder="1-30"
                    value={hijriDay}
                    onChange={(n) => setHijriDay(numberText(n))}
                    className="border-emerald-200 focus-visible:border-emerald-400 focus-visible:ring-emerald-200"
                  />
                </div>
                <div>
                  <label htmlFor="hijri-month" className="text-xs text-gray-500 block mb-1">{t.month}</label>
                  <NumberField
                    id="hijri-month"
                    placeholder="1-12"
                    value={hijriMonth}
                    onChange={(n) => setHijriMonth(numberText(n))}
                    className="border-emerald-200 focus-visible:border-emerald-400 focus-visible:ring-emerald-200"
                  />
                </div>
                <div>
                  <label htmlFor="hijri-year" className="text-xs text-gray-500 block mb-1">{t.year}</label>
                  <NumberField
                    id="hijri-year"
                    placeholder="1446"
                    value={hijriYear}
                    onChange={(n) => setHijriYear(numberText(n))}
                    className="border-emerald-200 focus-visible:border-emerald-400 focus-visible:ring-emerald-200"
                  />
                </div>
              </div>
              {hijriMonth && parseInt(hijriMonth) >= 1 && parseInt(hijriMonth) <= 12 && (
                <p className="text-xs text-emerald-700 mb-3">
                  <Calendar className="h-3 w-3 inline mr-1" />
                  {hijriMonthText(parseInt(hijriMonth), lang)}
                  {!namesInArabic(lang) && ` (${getHijriMonthName(parseInt(hijriMonth)).arabic})`}
                </p>
              )}
              <Button
                onClick={convertHijriToGregorian}
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white"
              >
                {t.convert}
              </Button>
            </div>

            {gregorianResult && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-xl border border-amber-200 bg-gradient-to-br from-amber-50 to-emerald-50 p-5 text-center"
              >
                <p className="text-xs text-amber-700 font-medium uppercase tracking-wider mb-2">
                  {t.gregorianDate}
                </p>
                <p className="text-3xl font-bold text-emerald-800">
                  {dateText(gregorianResult, lang)}
                </p>
              </motion.div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}
