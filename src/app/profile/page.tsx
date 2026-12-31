"use client";

import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useAuth } from "@/components/providers/auth-provider";
import { useZakatRecords, type ZakatRecord } from "@/hooks/use-zakat-records";
import { useSadaqahRecords } from "@/hooks/use-sadaqah-records";
import { useTasbihHistory } from "@/hooks/use-tasbih-history";
import { useFavoriteHadiths } from "@/hooks/use-favorite-hadiths";
import { useFavoriteDuas } from "@/hooks/use-favorite-duas";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useSalatTracker } from "@/hooks/use-salat-tracker";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { fadeIn, slideUp } from "@/lib/animations";
import { getLangFromCountry } from "@/lib/islamic-content";
import { PROFILE_PAGE_TEXTS } from "@/lib/profile-texts";
import { GOOGLE_TEXTS } from "@/lib/auth-texts";
import { userProfile } from "@/lib/user-profile";
import { UserAvatar } from "@/components/auth/user-avatar";
import { GoogleMark } from "@/components/auth/google-mark";
import { DEFAULT_FORM_DATA, type ZakatFormData } from "@/types/zakat";
import { ArrowLeft, LogIn, UserCircle, Calculator, Heart, BookHeart, CheckCircle, Clock, Star, BookOpen } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { PageSkeleton, DashboardSkeleton } from "@/components/ui/custom/loading-skeleton";
import { MyReport } from "@/components/dashboard/my-report";
import { currencyInfo } from "@/lib/format";

export default function ProfilePage() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [formData] = useLocalStorage<ZakatFormData>("zakat-calculator-data", DEFAULT_FORM_DATA);
  const { currency, currencySymbol } = currencyInfo(formData.currency);
  const lang = getLangFromCountry(formData.country);
  const t = PROFILE_PAGE_TEXTS[lang];

  // Data hooks
  const { fetchRecords, fetchPayments, error: zakatError } = useZakatRecords();
  const { records: sadaqahRecords, isLoading: sadaqahLoading, failed: sadaqahFailed } = useSadaqahRecords();
  const { sessions: tasbihSessions, isLoading: tasbihLoading, failed: tasbihFailed } = useTasbihHistory();
  const { favorites: hadithFavorites } = useFavoriteHadiths();
  const { favorites: duaFavorites } = useFavoriteDuas();
  const salatTracker = useSalatTracker(formData.country);

  /** Null until they have been read. */
  const [loadedZakat, setZakatRecords] = useState<ZakatRecord[] | null>(null);
  const zakatRecords = useMemo(() => loadedZakat ?? [], [loadedZakat]);

  useEffect(() => {
    if (isAuthenticated) fetchRecords().then(setZakatRecords);
  }, [isAuthenticated, fetchRecords]);

  const isLoading = loadedZakat === null || sadaqahLoading || tasbihLoading || salatTracker.isLoading;

  // Zakat yearly chart data
  const zakatYearlyData = useMemo(() => {
    // A chart adds and compares only one currency.
    return zakatRecords
      .filter((r) => r.currency === currency)
      .sort((a, b) => a.year - b.year)
      .map((r) => ({
        year: r.year.toString(),
        amount: r.zakat_amount,
        paid: r.is_paid,
      }));
  }, [zakatRecords, currency]);

  // Sadaqah monthly data (last 6 months)
  const sadaqahMonthlyData = useMemo(() => {
    const now = new Date();
    const months: { month: string; total: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const label = d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
      const m = d.getMonth();
      const y = d.getFullYear();
      const total = sadaqahRecords
        .filter((r) => {
          const rd = new Date(r.date);
          return r.currency === currency && rd.getMonth() === m && rd.getFullYear() === y;
        })
        .reduce((sum, r) => sum + r.amount, 0);
      months.push({ month: label, total });
    }
    return months;
  }, [sadaqahRecords, currency]);

  // Member since
  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : "";

  const account = userProfile(user);

  if (authLoading) {
    return (
      <PageSkeleton />
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col bg-gradient-to-b from-emerald-50/30 via-white to-amber-50/20">
        <Header countryCode={formData.country} />
        <main className="flex-1 flex items-center justify-center px-4 py-16">
          <motion.div className="text-center space-y-5 max-w-md" variants={fadeIn} initial="initial" animate="animate">
            <div className="h-20 w-20 mx-auto rounded-full bg-emerald-100 flex items-center justify-center">
              <LogIn className="h-10 w-10 text-emerald-600" />
            </div>
            <h2 className="text-2xl font-bold text-emerald-800">{t.signInTitle}</h2>
            <p className="text-sm text-gray-500 max-w-md mx-auto">{t.signInDesc}</p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <Link href="/auth/login">
                <Button className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2 h-11 px-6">
                  <LogIn className="h-4 w-4" /> {t.signIn}
                </Button>
              </Link>
              <Link href="/auth/register">
                <Button variant="outline" className="border-emerald-300 text-emerald-700 hover:bg-emerald-50 h-11 px-6">
                  {t.createAccount}
                </Button>
              </Link>
            </div>
          </motion.div>
        </main>
        <Footer countryCode={formData.country} />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-emerald-50/30 via-white to-amber-50/20">
      <div className="print:hidden"><Header countryCode={formData.country} /></div>
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-950 py-10 md:py-14">
          <div className="absolute inset-0 opacity-[0.06]">
            <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="profile-pattern" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
                  <path d="M40 0L80 40L40 80L0 40Z" fill="none" stroke="white" strokeWidth="0.5" />
                  <circle cx="40" cy="40" r="20" fill="none" stroke="white" strokeWidth="0.5" />
                  <circle cx="40" cy="40" r="10" fill="none" stroke="white" strokeWidth="0.3" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#profile-pattern)" />
            </svg>
          </div>

          <div className="relative mx-auto max-w-5xl px-4">
            <motion.div
              className="flex flex-col sm:flex-row items-center gap-5"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              {/* Avatar */}
              <div className="relative">
                <UserAvatar
                  photo={account.photo}
                  size={96}
                  className="h-20 w-20 md:h-24 md:w-24 bg-gradient-to-br from-amber-400 to-amber-600 shadow-lg shadow-amber-900/30"
                  fallback={<UserCircle className="h-12 w-12 md:h-14 md:w-14 text-white" aria-hidden />}
                />
                <div className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-emerald-500 border-2 border-emerald-900 flex items-center justify-center">
                  <CheckCircle className="h-3.5 w-3.5 text-white" />
                </div>
              </div>

              {/* User Info */}
              <div className="text-center sm:text-left">
                <h1 className="text-2xl md:text-3xl font-bold text-white">{account.name}</h1>
                <p className="text-emerald-200/80 text-sm mt-1">{user?.email}</p>
                {account.google && (
                  <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-medium text-gray-700">
                    <GoogleMark className="h-3.5 w-3.5" />
                    {GOOGLE_TEXTS[lang].signedIn}
                  </p>
                )}
                {memberSince && (
                  <p className="text-emerald-300/70 text-xs mt-1.5 flex items-center gap-1.5 justify-center sm:justify-start">
                    <Clock className="h-3 w-3" /> {t.memberSince} {memberSince}
                  </p>
                )}
              </div>

              {/* Arabic title */}
              <div className="sm:ml-auto text-center">
                <p className="font-arabic text-2xl md:text-3xl text-amber-300/60">رحلتك الروحانية</p>
                <p className="text-emerald-200/60 text-xs mt-1 tracking-wider uppercase">{t.subtitle}</p>
              </div>
            </motion.div>
          </div>
        </section>

        <div className="mx-auto max-w-5xl px-4 py-8">
          {/* Back button */}
          <motion.div className="mb-6" variants={fadeIn} initial="initial" animate="animate">
            <Link href="/">
              <Button variant="ghost" size="sm" className="gap-1">
                <ArrowLeft className="h-4 w-4" /> {t.back}
              </Button>
            </Link>
          </motion.div>

          {isLoading ? (
            <DashboardSkeleton label={t.loading} />
          ) : (
            <div className="space-y-8">
              <MyReport
                lang={lang}
                currency={currency}
                salat={salatTracker.records}
                sadaqah={sadaqahRecords}
                tasbih={tasbihSessions}
                zakat={zakatRecords}
                fetchPayments={fetchPayments}
                failed={{ salat: salatTracker.loadFailed, sadaqah: sadaqahFailed, tasbih: tasbihFailed, zakat: Boolean(zakatError) }}
              />

              {/* Zakat Overview */}
              <motion.div variants={slideUp} initial="initial" animate="animate">
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base flex items-center gap-2 text-emerald-800">
                        <Calculator className="h-4 w-4 text-emerald-600" />
                        {t.zakatOverview}
                      </CardTitle>
                      <Link href="/history">
                        <Button variant="ghost" size="sm" className="text-xs text-emerald-600 hover:text-emerald-700">
                          {t.viewAll} →
                        </Button>
                      </Link>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {zakatRecords.length === 0 ? (
                      <div className="text-center py-8">
                        <Calculator className="h-10 w-10 mx-auto text-muted-foreground/30 mb-3" />
                        <p className="text-sm text-muted-foreground">{t.noZakatYet}</p>
                        <Link href="/">
                          <Button size="sm" className="mt-3 bg-emerald-600 hover:bg-emerald-700">
                            <Calculator className="h-3.5 w-3.5 mr-1.5" /> {t.goToCalculator}
                          </Button>
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {/* Yearly bar chart */}
                        <div className="h-56">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={zakatYearlyData} margin={{ top: 5, right: 5, left: -10, bottom: 5 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                              <XAxis dataKey="year" tick={{ fontSize: 11 }} stroke="#9ca3af" />
                              <YAxis tick={{ fontSize: 11 }} stroke="#9ca3af" />
                              <Tooltip
                                formatter={(value) => [`${currencySymbol}${Number(value).toLocaleString()}`, "Zakat"]}
                                contentStyle={{
                                  borderRadius: "8px",
                                  border: "1px solid #d1fae5",
                                  boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                                }}
                              />
                              <Bar dataKey="amount" radius={[6, 6, 0, 0]} maxBarSize={48}>
                                {zakatYearlyData.map((entry, index) => (
                                  <Cell
                                    key={`cell-${index}`}
                                    fill={entry.paid ? "#10b981" : "#f59e0b"}
                                  />
                                ))}
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                        {/* Legend */}
                        <div className="flex items-center justify-center gap-6 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1.5">
                            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> {t.paid}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> {t.unpaid}
                          </span>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>

              {/* Sadaqah Summary */}
              <motion.div variants={slideUp} initial="initial" animate="animate">
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base flex items-center gap-2 text-emerald-800">
                        <Heart className="h-4 w-4 text-rose-500" />
                        {t.sadaqahSummary}
                      </CardTitle>
                      <Link href="/sadaqah">
                        <Button variant="ghost" size="sm" className="text-xs text-emerald-600 hover:text-emerald-700">
                          {t.viewAll} →
                        </Button>
                      </Link>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {sadaqahRecords.length === 0 ? (
                      <div className="text-center py-8">
                        <Heart className="h-10 w-10 mx-auto text-muted-foreground/30 mb-3" />
                        <p className="text-sm text-muted-foreground">{t.noSadaqahYet}</p>
                        <Link href="/sadaqah">
                          <Button size="sm" className="mt-3 bg-rose-600 hover:bg-rose-700">
                            <Heart className="h-3.5 w-3.5 mr-1.5" /> {t.startTracking}
                          </Button>
                        </Link>
                      </div>
                    ) : (
                      <div className="h-52">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={sadaqahMonthlyData} margin={{ top: 5, right: 5, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                            <XAxis dataKey="month" tick={{ fontSize: 10 }} stroke="#9ca3af" />
                            <YAxis tick={{ fontSize: 10 }} stroke="#9ca3af" />
                            <Tooltip
                              formatter={(value) => [`${currencySymbol}${Number(value).toFixed(2)}`, "Sadaqah"]}
                              contentStyle={{
                                borderRadius: "8px",
                                border: "1px solid #ffe4e6",
                                boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                              }}
                            />
                            <Bar dataKey="total" fill="#f43f5e" radius={[6, 6, 0, 0]} maxBarSize={40} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>

              {/* Favorites Summary */}
              <motion.div variants={slideUp} initial="initial" animate="animate">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2 text-emerald-800">
                      <Star className="h-4 w-4 text-amber-500" />
                      {t.favoritesSaved}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Link href="/hadith" className="group">
                        <div className="flex items-center gap-4 p-4 rounded-xl border border-cyan-200/50 bg-gradient-to-br from-cyan-50/50 to-white hover:shadow-md transition-all">
                          <div className="h-12 w-12 rounded-xl bg-cyan-100 flex items-center justify-center group-hover:scale-105 transition-transform">
                            <BookHeart className="h-6 w-6 text-cyan-600" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-800">{hadithFavorites.length} {t.hadith}</p>
                            <p className="text-xs text-muted-foreground">{t.viewAll} →</p>
                          </div>
                        </div>
                      </Link>
                      <Link href="/duas" className="group">
                        <div className="flex items-center gap-4 p-4 rounded-xl border border-purple-200/50 bg-gradient-to-br from-purple-50/50 to-white hover:shadow-md transition-all">
                          <div className="h-12 w-12 rounded-xl bg-purple-100 flex items-center justify-center group-hover:scale-105 transition-transform">
                            <BookOpen className="h-6 w-6 text-purple-600" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-800">{duaFavorites.length} {t.duas}</p>
                            <p className="text-xs text-muted-foreground">{t.viewAll} →</p>
                          </div>
                        </div>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Motivational footer */}
              <motion.div className="text-center py-6" variants={fadeIn} initial="initial" animate="animate">
                <p className="font-arabic text-lg text-amber-600/50 mb-1">
                  إِنَّ اللَّهَ لَا يُضِيعُ أَجْرَ الْمُحْسِنِينَ
                </p>
                <p className="text-sm text-muted-foreground">
                  &ldquo;Indeed, Allah does not waste the reward of those who do good.&rdquo; &mdash; Quran 9:120
                </p>
              </motion.div>
            </div>
          )}
        </div>
      </main>
      <Footer countryCode={formData.country} />
    </div>
  );
}
