"use client";

import { countryName, currencyName } from "@/lib/region-names";
import { localDigits } from "@/lib/display-time";
import { Named } from "@/components/ui/custom/named";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { COUNTRIES } from "@/lib/constants";
import { SectionCard } from "@/components/ui/custom/section-card";
import { LiveBadge } from "@/components/ui/custom/live-badge";
import { PriceSkeleton, Skeleton } from "@/components/ui/custom/loading-skeleton";
import { staggerContainer, staggerItem } from "@/lib/animations";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { ZakatFormData, NisabBasis, GoldKarat, SilverGrade } from "@/types/zakat";
import type { MetalPrices } from "@/hooks/use-metal-prices";
import type { TransLang } from "@/lib/islamic-content";
import { t, biDesc } from "@/lib/form-translations";
import { formatCurrency } from "@/lib/format";
import { NISAB_GOLD_GRAMS, NISAB_SILVER_GRAMS } from "@/lib/constants";
import { MapPin, Globe, ChevronDown } from "lucide-react";
import { goldPerGram, silverPerGram } from "@/lib/metals/prices";
import { PriceCard, PriceSource, OwnPrice } from "./metal-price-card";

interface CountryStepProps {
  formData: ZakatFormData;
  onChange: (updates: Partial<ZakatFormData>) => void;
  prices: MetalPrices | null;
  pricesLoading: boolean;
  detectedCountry?: string | null;
  lang: TransLang;
}

const GOLD_KARATS: GoldKarat[] = [22, 21, 18, 24];
const SILVER_GRADES: SilverGrade[] = ["22", "21", "18", "traditional"];

export function CountryStep({ formData, onChange, prices, pricesLoading, detectedCountry, lang }: CountryStepProps) {
  const [countryOpen, setCountryOpen] = useState(false);
  const [pickedKarat, setDisplayKarat] = useState<GoldKarat | null>(null);
  const displayKarat = pickedKarat ?? formData.goldKarat;
  const isLocal = lang !== "en";
  const detectedInfo = detectedCountry ? COUNTRIES.find((c) => c.code === detectedCountry) : null;
  const selectedCountry = COUNTRIES.find((c) => c.code === formData.country);
  const symbol = selectedCountry?.currencySymbol ?? "";
  const silverGrade = formData.silverGrade ?? "traditional";
  const nisabGold = prices ? NISAB_GOLD_GRAMS * prices.goldPricePerGram : 0;
  const nisabSilver = prices ? NISAB_SILVER_GRAMS * prices.silverPricePerGram : 0;
  const nisabGoldInKarat = displayKarat < 24 ? (NISAB_GOLD_GRAMS / (displayKarat / 24)).toFixed(2) : null;

  return (
    <motion.div
      className="space-y-6"
      variants={staggerContainer}
      initial="initial"
      animate="animate"
    >
      {/* Auto-detected inline hint (shown inside the country selector below) */}

      {/* Country Selection - Collapsible */}
      <motion.div variants={staggerItem}>
        <SectionCard
          title="Select Your Country"
          titleAr={isLocal ? t(lang, "selectCountry") : "اختر بلدك"}
          description={isLocal ? biDesc(lang, "selectCountry_desc") : "This determines your currency and localizes gold/silver prices"}
          icon={Globe}
        >
          {/* Current selection + toggle */}
          <button
            onClick={() => setCountryOpen(!countryOpen)}
            className="w-full flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50/50 px-3 py-2.5 hover:bg-emerald-50 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              {selectedCountry && (
                <>
                  <span className="text-xl">{selectedCountry.flag}</span>
                  <div className="text-left">
                    <p className="text-sm font-semibold text-emerald-800">{countryName(selectedCountry.code, selectedCountry.name, lang)}</p>
                    <p className="text-xs text-emerald-700">{currencyName(selectedCountry.currency, lang)} ({selectedCountry.currencySymbol})</p>
                  </div>
                </>
              )}
            </div>
            <div className="flex items-center gap-2">
              {detectedInfo && formData.country === detectedCountry && (
                <span className="flex items-center gap-1 text-[10px] text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-full">
                  <MapPin className="h-2.5 w-2.5" />
                  <span className="sr-only sm:not-sr-only">{t(lang, "autoSelected")}</span>
                </span>
              )}
              <ChevronDown className={cn(
                "h-4 w-4 text-emerald-700 transition-transform duration-200",
                countryOpen && "rotate-180"
              )} />
            </div>
          </button>

          <AnimatePresence>
            {countryOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-1.5 mt-3">
                  {COUNTRIES.map((country) => (
                    <button
                      key={country.code}
                      onClick={() => {
                        onChange({ country: country.code, currency: country.currency });
                        setCountryOpen(false);
                      }}
                      className={cn(
                        "relative flex flex-col items-center gap-0.5 rounded-md px-1 py-2 text-center transition-all",
                        formData.country === country.code
                          ? "bg-emerald-100 font-semibold"
                          : "hover:bg-gray-50",
                        detectedCountry === country.code && formData.country !== country.code
                          && "bg-emerald-50/60"
                      )}
                    >
                      {detectedCountry === country.code && formData.country !== country.code && (
                        <div className="absolute top-0.5 right-0.5">
                          <MapPin className="h-2.5 w-2.5 text-emerald-500" />
                        </div>
                      )}
                      <span className="text-xl leading-none">{country.flag}</span>
                      <p className="truncate text-[10px] w-full leading-tight mt-0.5">{countryName(country.code, country.name, lang)}</p>
                      <p className="text-[9px] text-muted-foreground leading-none">{country.currency}</p>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </SectionCard>
      </motion.div>

      {/* Live Metal Prices */}
      <motion.div variants={staggerItem}>
        <SectionCard
          title="Live Metal Prices"
          titleAr={lang === "bn" ? "ধাতুর বাজারদর" : "أسعار المعادن"}
          // BAJUS rates are dated, not live; the line under them says from when.
          badge={
            prices?.source === "bajus" ? undefined : <LiveBadge
              isLive={!!prices?.live}
              loading={pricesLoading && !prices}
              timestamp={prices?.timestamp}
            />
          }
        >
          {pricesLoading && !prices ? (
            <div className="grid grid-cols-2 gap-6">
              <PriceSkeleton />
              <PriceSkeleton />
            </div>
          ) : prices ? (
            <>
            {/* Currency indicator */}
            <div className="mb-3 flex items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                {selectedCountry?.flag} {currencyName(formData.currency, lang)} ({selectedCountry?.currencySymbol})
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <PriceCard
                lang={lang}
                metal="gold"
                symbol={symbol}
                perGram={goldPerGram(prices, displayKarat)}
                options={GOLD_KARATS.map((k) => ({ value: k, label: lang === "bn" ? `${localDigits(k, lang)} ক্যারেট` : `${k}K` }))}
                selected={displayKarat}
                onSelect={setDisplayKarat}
              />
              <PriceCard
                lang={lang}
                metal="silver"
                symbol={symbol}
                perGram={silverPerGram(prices, silverGrade)}
                options={prices.silverByGrade ? SILVER_GRADES.map((g) => ({ value: g, label: g === "traditional" ? t(lang, "traditional") : lang === "bn" ? `${localDigits(g, lang)} ক্যারেট` : `${g}K` })) : []}
                selected={silverGrade}
                onSelect={(grade) => onChange({ silverGrade: grade })}
              />
            </div>

            <PriceSource prices={prices} lang={lang} />
            <OwnPrice formData={formData} onChange={onChange} prices={prices} lang={lang} />
            </>
          ) : (
            <p className="text-sm text-red-500">{isLocal ? t(lang, "unableToLoadPrices") : "Unable to load prices. Please check your internet connection."}</p>
          )}
        </SectionCard>
      </motion.div>

      {/* Nisab Display */}
      <motion.div variants={staggerItem}>
        <SectionCard
          title="Current Nisab Threshold"
          titleAr={isLocal ? t(lang, "currentNisab") : "نصاب الزكاة"}
          description={isLocal ? biDesc(lang, "currentNisab_desc") : "Nisab is the minimum wealth threshold for Zakat to be obligatory"}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              onClick={() => onChange({ nisabBasis: "gold" as NisabBasis })}
              className={cn(
                "rounded-xl border-2 p-4 text-left transition-all",
                formData.nisabBasis === "gold"
                  ? "border-amber-400 bg-amber-50 shadow-sm"
                  : "border-muted hover:border-amber-300"
              )}
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="h-3 w-3 rounded-full bg-amber-500" />
                <Label className="font-semibold text-amber-700">
                  <Named en="Gold Nisab" local={isLocal ? t(lang, "goldNisab") : "نصاب الذهب"} className="font-arabic text-xs text-amber-400" />
                </Label>
                {formData.nisabBasis === "gold" && (
                  <span className="ml-auto text-xs font-medium text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                    {isLocal ? t(lang, "selected") : "Selected"}
                  </span>
                )}
              </div>
              {pricesLoading && !prices ? (
                <Skeleton className="h-6 w-28" />
              ) : prices ? (
                <>
                  <p className="text-lg font-bold text-amber-900">
                    {formatCurrency(nisabGold, formData.currency)}
                  </p>
                  {nisabGoldInKarat ? (
                    <p className="text-xs text-muted-foreground mt-1">
                      {lang === "bn" ? <>{localDigits(NISAB_GOLD_GRAMS, lang)} গ্রাম খাঁটি সোনা ≈ <span className="font-semibold text-amber-700">{localDigits(displayKarat, lang)} ক্যারেটের {localDigits(nisabGoldInKarat, lang)} গ্রাম</span></> : <>{NISAB_GOLD_GRAMS}g pure gold ≈ <span className="font-semibold text-amber-700">{nisabGoldInKarat}g of {displayKarat}K</span></>}
                    </p>
                  ) : (
                    <p className="text-xs text-muted-foreground mt-1">
                      {lang === "bn" ? `২৪ ক্যারেট ${localDigits(NISAB_GOLD_GRAMS, lang)} গ্রাম খাঁটি সোনা ধরে` : `Based on ${NISAB_GOLD_GRAMS}g of 24K pure gold`}
                    </p>
                  )}
                </>
              ) : (
                <p className="text-sm text-red-400">{isLocal ? t(lang, "priceUnavailable") : "Price unavailable"}</p>
              )}
            </button>

            <button
              onClick={() => onChange({ nisabBasis: "silver" as NisabBasis })}
              className={cn(
                "rounded-xl border-2 p-4 text-left transition-all",
                formData.nisabBasis === "silver"
                  ? "border-gray-400 bg-gray-50 shadow-sm"
                  : "border-muted hover:border-gray-300"
              )}
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="h-3 w-3 rounded-full bg-gray-400" />
                <Label className="font-semibold text-gray-700">
                  <Named en="Silver Nisab" local={isLocal ? t(lang, "silverNisab") : "نصاب الفضة"} className="font-arabic text-xs text-gray-500" />
                </Label>
                {formData.nisabBasis === "silver" && (
                  <span className="ml-auto text-xs font-medium text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                    {isLocal ? t(lang, "selected") : "Selected"}
                  </span>
                )}
              </div>
              {pricesLoading && !prices ? (
                <Skeleton className="h-6 w-28" />
              ) : prices ? (
                <p className="text-lg font-bold text-gray-900">
                  {formatCurrency(nisabSilver, formData.currency)}
                </p>
              ) : (
                <p className="text-sm text-red-400">{isLocal ? t(lang, "priceUnavailable") : "Price unavailable"}</p>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                {(isLocal ? t(lang, "basedOnSilver") : "Based on {amount}g of silver (recommended by majority scholars)").replace("{amount}", localDigits(NISAB_SILVER_GRAMS, lang))}
              </p>
            </button>
          </div>
        </SectionCard>
      </motion.div>
    </motion.div>
  );
}
