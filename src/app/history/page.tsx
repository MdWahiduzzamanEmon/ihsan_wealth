"use client";

import { useSay } from "@/hooks/use-lang";
import { ZakatReminder } from "@/components/zakat/zakat-reminder";
import { useState, useEffect, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useAuth } from "@/components/providers/auth-provider";
import { useZakatRecords, type ZakatRecord, type ZakatPayment } from "@/hooks/use-zakat-records";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { staggerContainer, staggerItem, fadeIn } from "@/lib/animations";
import { formatCurrency } from "@/lib/format";
import {
  Calendar, Trash2, CheckCircle, ArrowLeft,
  BarChart3, LogIn, Plus, DollarSign, FileText,
  Pencil, X, Check
} from "lucide-react";
import { recordToCertificateData } from "@/components/dashboard/zakat-certificate";
import { CertificatePreviewModal } from "@/components/dashboard/certificate-preview-modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { HistoryComparisonChart } from "@/components/lazy-charts";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { DEFAULT_FORM_DATA, type ZakatFormData } from "@/types/zakat";
import { getLangFromCountry, HISTORY_PAGE_TEXTS, type TransLang } from "@/lib/islamic-content";
import { PageSkeleton, ListSkeleton } from "@/components/ui/custom/loading-skeleton";
import { NumberField, numberText } from "@/components/ui/custom/number-field";
import { otherDues } from "@/lib/zakat-calculator";
import { UI_TEXTS } from "@/lib/islamic-content";

/** Everything a saved calculation says is owed: zakat on wealth, Ushr and Fitr. */
const dueTotal = (record: ZakatRecord) => {
  const { ushr, fitr } = otherDues(record.form_data);
  return record.zakat_amount + ushr + fitr;
};

function OtherDues({ record, lang }: { record: ZakatRecord; lang: TransLang }) {
  const t = UI_TEXTS[lang];
  const { ushr, fitr } = otherDues(record.form_data);
  if (ushr + fitr === 0) return null;
  return (
    <p className="text-xs text-gray-700">
      {ushr > 0 && <span className="block">{t.ushrLabel} {formatCurrency(ushr, record.currency)}</span>}
      {fitr > 0 && <span className="block">{t.fitrLabel} {formatCurrency(fitr, record.currency)}</span>}
      <span className="block font-semibold">{t.totalDueLabel} {formatCurrency(dueTotal(record), record.currency)}</span>
    </p>
  );
}

// The stored value of each recipient category, and its English name.
const CATEGORY_LABELS: Record<string, string> = {
  poor: "Poor (Faqir)", needy: "Needy (Miskin)", collector: "Collector (Amil)", convert: "New Muslim",
  debt: "Debt Relief", fisabilillah: "Fi Sabilillah", traveler: "Traveler (Ibn Sabil)", other: "Other",
};

export default function HistoryPage() {
  const say = useSay();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [formData] = useLocalStorage<ZakatFormData>("zakat-calculator-data", DEFAULT_FORM_DATA);
  const lang = getLangFromCountry(formData.country) as TransLang;
  const t = HISTORY_PAGE_TEXTS[lang];
  const isRtl = lang === "ar" || lang === "ur";
  const { fetchRecords, deleteRecord, markPaid, addPayment, fetchPayments, updatePayment, deletePayment, loading, error } = useZakatRecords();
  const [records, setRecords] = useState<ZakatRecord[]>([]);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [compareYears, setCompareYears] = useState<[number, number] | null>(null);
  const [payments, setPayments] = useState<Record<string, ZakatPayment[]>>({});
  const [showPaymentForm, setShowPaymentForm] = useState<string | null>(null);
  const [paymentData, setPaymentData] = useState({ amount: "", recipient: "", category: "poor", notes: "" });
  const [certificateRecord, setCertificateRecord] = useState<ZakatRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ZakatRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deletePaymentTarget, setDeletePaymentTarget] = useState<{ payment: ZakatPayment; recordId: string } | null>(null);
  const [isDeletingPayment, setIsDeletingPayment] = useState(false);
  const [editingPayment, setEditingPayment] = useState<string | null>(null);
  const [editPaymentData, setEditPaymentData] = useState({ amount: "", recipient: "", category: "" });

  const loadRecords = async () => {
    const data = await fetchRecords(selectedYear ? { year: selectedYear } : undefined);
    setRecords(data);
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadRecords();
    }
  }, [isAuthenticated]);

  const years = [...new Set(records.map((r) => r.year))].sort((a, b) => b - a);
  // The newest year on which zakat was due: its anniversary is the next one.
  const latestDue = records.filter((r) => r.zakat_amount > 0).sort((a, b) => b.calculated_at.localeCompare(a.calculated_at))[0];
  const filteredRecords = selectedYear
    ? records.filter((r) => r.year === selectedYear)
    : records;

  const handleConfirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    if (await deleteRecord(deleteTarget.id)) {
      setRecords((prev) => prev.filter((r) => r.id !== deleteTarget.id));
    }
    setIsDeleting(false);
    setDeleteTarget(null);
  }, [deleteTarget, deleteRecord]);

  const handleMarkPaid = async (id: string) => {
    if (await markPaid(id)) {
      setRecords((prev) => prev.map((r) => r.id === id ? { ...r, is_paid: true, paid_at: new Date().toISOString() } : r));
    }
  };

  const addingPayment = useRef(false);

  const handleAddPayment = async (recordId: string) => {
    if (addingPayment.current || !(parseFloat(paymentData.amount) > 0)) return;
    addingPayment.current = true;
    const result = await addPayment({
      record_id: recordId,
      amount: parseFloat(paymentData.amount) || 0,
      recipient: paymentData.recipient,
      category: paymentData.category,
      notes: paymentData.notes || undefined,
    });
    addingPayment.current = false;
    if (result) {
      setPayments((prev) => ({
        ...prev,
        [recordId]: [result, ...(prev[recordId] || [])],
      }));
      // Keep form open — just reset fields for the next entry
      setPaymentData({ amount: "", recipient: "", category: "poor", notes: "" });
    }
  };

  const loadPayments = async (recordId: string) => {
    const data = await fetchPayments(recordId);
    setPayments((prev) => ({ ...prev, [recordId]: data }));
  };

  const handleDeletePayment = useCallback(async () => {
    if (!deletePaymentTarget) return;
    setIsDeletingPayment(true);
    const success = await deletePayment(deletePaymentTarget.payment.id);
    if (success) {
      setPayments((prev) => ({
        ...prev,
        [deletePaymentTarget.recordId]: (prev[deletePaymentTarget.recordId] || []).filter(
          (p) => p.id !== deletePaymentTarget.payment.id
        ),
      }));
    }
    setIsDeletingPayment(false);
    setDeletePaymentTarget(null);
  }, [deletePaymentTarget, deletePayment]);

  const handleStartEditPayment = (payment: ZakatPayment) => {
    setEditingPayment(payment.id);
    setEditPaymentData({
      amount: String(payment.amount),
      recipient: payment.recipient,
      category: payment.category,
    });
  };

  const handleSaveEditPayment = async (payment: ZakatPayment, recordId: string) => {
    const updated = await updatePayment(payment.id, {
      amount: parseFloat(editPaymentData.amount) || payment.amount,
      recipient: editPaymentData.recipient || payment.recipient,
      category: editPaymentData.category || payment.category,
    });
    if (updated) {
      setPayments((prev) => ({
        ...prev,
        [recordId]: (prev[recordId] || []).map((p) => (p.id === payment.id ? updated : p)),
      }));
    }
    setEditingPayment(null);
  };


  // Comparison chart data
  const comparisonData = compareYears
    ? (() => {
        const [y1, y2] = compareYears;
        const r1 = records.find((r) => r.year === y1);
        const r2 = records.find((r) => r.year === y2);
        if (!r1 || !r2) return [];
        const categories = new Set([
          ...r1.breakdown.map((b) => b.category),
          ...r2.breakdown.map((b) => b.category),
        ]);
        return Array.from(categories).map((cat) => ({
          category: say(cat),
          [y1]: r1.breakdown.find((b) => b.category === cat)?.amount || 0,
          [y2]: r2.breakdown.find((b) => b.category === cat)?.amount || 0,
        }));
      })()
    : [];

  if (authLoading) {
    return (
      <PageSkeleton />
    );
  }

  if (!isAuthenticated) {
    return (
      <div
        className="flex min-h-screen flex-col bg-gradient-to-b from-emerald-50/30 via-white to-amber-50/20"
        dir={isRtl ? "rtl" : "ltr"}
      >
        <Header countryCode={formData.country} />
        <main className="flex-1 flex items-center justify-center px-4 py-16">
          <motion.div className="text-center space-y-5 max-w-md" variants={fadeIn} initial="initial" animate="animate">
            <div className="h-20 w-20 mx-auto rounded-full bg-emerald-100 flex items-center justify-center">
              <LogIn className="h-10 w-10 text-emerald-700" />
            </div>
            <h1 className="text-2xl font-bold text-emerald-800">{t.signInRequired}</h1>
            <p className="text-gray-500 leading-relaxed">
              {t.signInDesc}
            </p>
            <div className="flex gap-3 justify-center pt-2">
              <Link href="/auth/login">
                <Button className="bg-emerald-700 hover:bg-emerald-800 gap-2 h-11 px-6">
                  <LogIn className="h-4 w-4" /> {t.signIn}
                </Button>
              </Link>
              <Link href="/auth/register">
                <Button variant="outline" className="gap-2 h-11 px-6">{t.createAccount}</Button>
              </Link>
            </div>
          </motion.div>
        </main>
        <Footer countryCode={formData.country} />
      </div>
    );
  }

  return (
    <div
      className="flex min-h-screen flex-col bg-gradient-to-b from-emerald-50/30 via-white to-amber-50/20"
      dir={isRtl ? "rtl" : "ltr"}
    >
      <Header countryCode={formData.country} />
      <main className="flex-1">
        <div className="mx-auto max-w-5xl px-4 py-10">
          {/* Title */}
          <motion.div className="mb-8" variants={fadeIn} initial="initial" animate="animate">
            <div className="flex items-center gap-3 mb-3">
              <Link href="/">
                <Button variant="ghost" size="sm" className="gap-1">
                  <ArrowLeft className="h-4 w-4" /> {t.back}
                </Button>
              </Link>
            </div>
            <h1 className="text-3xl font-bold text-emerald-800 flex items-center gap-3">
              <Calendar className="h-8 w-8" />
              {t.zakatHistory}
              <span className="font-arabic text-xl text-emerald-700">{t.zakatHistoryAr}</span>
            </h1>
            <p className="text-gray-500 mt-1.5">{t.trackSubtitle}</p>
          </motion.div>

          {/* Year Filter Pills */}
          {years.length > 0 && (
            <motion.div className="mb-6 flex flex-wrap gap-2" variants={fadeIn} initial="initial" animate="animate">
              <button
                onClick={() => setSelectedYear(null)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  !selectedYear ? "bg-emerald-700 text-white" : "bg-muted hover:bg-emerald-100"
                }`}
              >
                {t.allYears}
              </button>
              {years.map((y) => (
                <button
                  key={y}
                  onClick={() => setSelectedYear(selectedYear === y ? null : y)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                    selectedYear === y ? "bg-emerald-700 text-white" : "bg-muted hover:bg-emerald-100"
                  }`}
                >
                  {y}
                </button>
              ))}
            </motion.div>
          )}

          {/* Comparison Selector */}
          {years.length >= 2 && (
            <motion.div className="mb-6" variants={fadeIn} initial="initial" animate="animate">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-emerald-700" />
                    {t.compareYears}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap items-center gap-3">
                    {years.slice(0, 6).map((y) => (
                      <button
                        key={y}
                        onClick={() => {
                          if (!compareYears) {
                            setCompareYears([y, years.find((yr) => yr !== y) || y]);
                          } else if (compareYears[0] === y) {
                            setCompareYears(null);
                          } else if (compareYears[1] === y) {
                            setCompareYears(null);
                          } else {
                            setCompareYears([compareYears[0], y]);
                          }
                        }}
                        className={`px-3 py-1 rounded-lg text-sm font-medium border-2 transition-all ${
                          compareYears?.includes(y)
                            ? "border-blue-500 bg-blue-50 text-blue-700"
                            : "border-muted hover:border-blue-300"
                        }`}
                      >
                        {y}
                      </button>
                    ))}
                    {compareYears && (
                      <button
                        onClick={() => setCompareYears(null)}
                        className="text-xs text-muted-foreground hover:text-red-500"
                      >
                        {t.clear}
                      </button>
                    )}
                  </div>

                  {/* Comparison Chart */}
                  {compareYears && comparisonData.length > 0 && (
                    <div className="mt-4">
                      <HistoryComparisonChart
                        data={comparisonData}
                        years={[compareYears[0], compareYears[1]]}
                        format={(value) => formatCurrency(value, records.find((r) => r.year === compareYears[0])?.currency || "USD")}
                      />
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}

          {latestDue && <div className="mb-4"><ZakatReminder lang={lang} country={formData.country} paidOn={latestDue.calculated_at} /></div>}

          {/* Records */}
          {loading && records.length === 0 ? (
            <ListSkeleton />
          ) : filteredRecords.length === 0 ? (
            <motion.div className="text-center py-20 space-y-4" variants={fadeIn} initial="initial" animate="animate">
              <Calendar className="h-12 w-12 mx-auto text-muted-foreground/40" />
              <h3 className="text-lg font-medium text-muted-foreground">{t.noRecords}</h3>
              <p className="text-sm text-muted-foreground/70 max-w-sm mx-auto">
                {t.noRecordsDesc}
              </p>
              <Link href="/">
                <Button className="bg-emerald-700 hover:bg-emerald-800 mt-2 h-11 px-6">{t.goToCalculator}</Button>
              </Link>
            </motion.div>
          ) : (
            <motion.div className="space-y-4" variants={staggerContainer} initial="initial" animate="animate">
              {filteredRecords.map((record) => (
                <motion.div key={record.id} variants={staggerItem}>
                  <Card className={record.is_paid ? "border-emerald-200 bg-emerald-50/30" : ""}>
                    <CardContent className="pt-6">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline" className="text-lg font-bold px-3">
                              {record.year}
                            </Badge>
                            <Badge className={record.is_above_nisab ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-600"}>
                              {record.is_above_nisab ? t.aboveNisab : t.belowNisab}
                            </Badge>
                            {record.is_paid && (
                              <Badge className="bg-green-100 text-green-700 gap-1">
                                <CheckCircle className="h-3 w-3" /> {t.paid}
                              </Badge>
                            )}
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                            <div>
                              <p className="text-muted-foreground">{t.totalAssets}</p>
                              <p className="font-semibold">{formatCurrency(record.total_assets, record.currency)}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">{t.deductions}</p>
                              <p className="font-semibold text-red-600">-{formatCurrency(record.total_deductions, record.currency)}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">{t.netWealth}</p>
                              <p className="font-semibold">{formatCurrency(record.net_zakatable_wealth, record.currency)}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">{t.zakatDue}</p>
                              <p className="font-bold text-emerald-700 text-lg">
                                {formatCurrency(record.zakat_amount, record.currency)}
                              </p>
                              <OtherDues record={record} lang={lang} />
                            </div>
                          </div>

                          {/* Section Breakdown */}
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {record.breakdown
                              .filter((b) => b.amount > 0)
                              .map((b) => (
                                <span
                                  key={b.category}
                                  className="inline-flex items-center gap-1 text-xs bg-muted rounded-full px-2 py-0.5"
                                >
                                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: b.color }} />
                                  {say(b.category)}: {formatCurrency(b.amount, record.currency)}
                                </span>
                              ))}
                          </div>

                          <p className="text-xs text-muted-foreground mt-2">
                            {t.calculated} {new Date(record.calculated_at).toLocaleDateString(lang === "bn" ? "bn-BD" : undefined)} &middot;
                            {lang === "bn" ? `${say(record.nisab_basis)}র নিসাব` : `${record.nisab_basis} nisab`} &middot; {record.country}/{record.currency}
                            {" "}({say(record.prices_were_live ? "live prices" : "estimated")})
                          </p>
                        </div>

                        <div className="flex sm:flex-col gap-2">
                          {!record.is_paid && (record.is_above_nisab || dueTotal(record) > 0) && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleMarkPaid(record.id)}
                              className="gap-1 text-emerald-700 border-emerald-200 hover:bg-emerald-50"
                            >
                              <CheckCircle className="h-3.5 w-3.5" /> {t.markPaid}
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setCertificateRecord(record)}
                            className="gap-1"
                          >
                            <FileText className="h-3.5 w-3.5" /> {t.certificate}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              if (showPaymentForm === record.id) {
                                setShowPaymentForm(null);
                              } else {
                                setShowPaymentForm(record.id);
                                loadPayments(record.id);
                              }
                            }}
                            className="gap-1"
                          >
                            <DollarSign className="h-3.5 w-3.5" /> {t.payments}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setDeleteTarget(record)}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50 gap-1"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>

                      {/* Payment Tracker */}
                      {showPaymentForm === record.id && (
                        <div className="mt-4 pt-4 border-t space-y-3">
                          <h4 className="text-sm font-semibold flex items-center gap-2">
                            <DollarSign className="h-4 w-4 text-emerald-700" />
                            {t.paymentTracker}
                          </h4>

                          {/* Existing payments */}
                          {payments[record.id]?.length > 0 && (
                            <div className="space-y-2">
                              {payments[record.id].map((p) => (
                                <div key={p.id} className="rounded-lg border border-gray-100 bg-muted/50 p-2.5">
                                  {editingPayment === p.id ? (
                                    /* Inline edit mode */
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 items-end">
                                      <NumberField
                                        value={editPaymentData.amount}
                                        onChange={(n) => setEditPaymentData((d) => ({ ...d, amount: numberText(n) }))}
                                        aria-label={t.amount}
                                        className="h-8 text-sm"
                                      />
                                      <Input
                                        value={editPaymentData.recipient}
                                        onChange={(e) => setEditPaymentData((d) => ({ ...d, recipient: e.target.value }))}
                                        className="h-8 text-sm"
                                      />
                                      <select
                                        value={editPaymentData.category}
                                        onChange={(e) => setEditPaymentData((d) => ({ ...d, category: e.target.value }))}
                                        className="h-8 w-full rounded-md border text-sm px-2"
                                      >
                                        <option value="poor">{say("Poor (Faqir)")}</option>
                                        <option value="needy">{say("Needy (Miskin)")}</option>
                                        <option value="collector">{say("Collector (Amil)")}</option>
                                        <option value="convert">{say("New Muslim")}</option>
                                        <option value="debt">{say("Debt Relief")}</option>
                                        <option value="fisabilillah">{say("Fi Sabilillah")}</option>
                                        <option value="traveler">{say("Traveler (Ibn Sabil)")}</option>
                                        <option value="other">{say("Other")}</option>
                                      </select>
                                      <div className="flex gap-1">
                                        <Button
                                          size="sm"
                                          onClick={() => handleSaveEditPayment(p, record.id)}
                                          className="bg-emerald-700 hover:bg-emerald-800 h-8 flex-1"
                                        >
                                          <Check className="h-3.5 w-3.5" />
                                        </Button>
                                        <Button
                                          size="sm"
                                          variant="outline"
                                          onClick={() => setEditingPayment(null)}
                                          className="h-8"
                                        >
                                          <X className="h-3.5 w-3.5" />
                                        </Button>
                                      </div>
                                    </div>
                                  ) : (
                                    /* Display mode */
                                    <div className="flex items-center justify-between text-sm">
                                      <div className="flex items-center gap-2 flex-wrap min-w-0">
                                        <span className="font-medium">{formatCurrency(p.amount, record.currency)}</span>
                                        <span className="text-muted-foreground">{lang === "bn" ? `${p.recipient}-কে` : `to ${p.recipient}`}</span>
                                        <Badge variant="outline" className="text-xs">{lang === "bn" ? say(CATEGORY_LABELS[p.category] ?? p.category) : p.category}</Badge>
                                        <span className="text-xs text-muted-foreground">
                                          {new Date(p.paid_at).toLocaleDateString(lang === "bn" ? "bn-BD" : undefined)}
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-1 shrink-0 ml-2">
                                        <button
                                          onClick={() => handleStartEditPayment(p)}
                                          className="p-1.5 rounded-md text-gray-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                                          title={say("Edit")}
                                        >
                                          <Pencil className="h-3.5 w-3.5" />
                                        </button>
                                        <button
                                          onClick={() => setDeletePaymentTarget({ payment: p, recordId: record.id })}
                                          className="p-1.5 rounded-md text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                                          title={say("Delete")}
                                        >
                                          <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Add payment form */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            <div>
                              <Label className="text-xs">{t.amount}</Label>
                              <NumberField
                                placeholder="0.00"
                                value={paymentData.amount}
                                onChange={(n) => setPaymentData((p) => ({ ...p, amount: numberText(n) }))}
                                aria-label={t.amount}
                                className="h-8 text-sm"
                              />
                            </div>
                            <div>
                              <Label className="text-xs">{t.recipient}</Label>
                              <Input
                                placeholder={t.recipient}
                                value={paymentData.recipient}
                                onChange={(e) => setPaymentData((p) => ({ ...p, recipient: e.target.value }))}
                                className="h-8 text-sm"
                              />
                            </div>
                            <div>
                              <Label className="text-xs">{t.category}</Label>
                              <select
                                value={paymentData.category}
                                onChange={(e) => setPaymentData((p) => ({ ...p, category: e.target.value }))}
                                className="h-8 w-full rounded-md border text-sm px-2"
                              >
                                <option value="poor">{say("Poor (Faqir)")}</option>
                                <option value="needy">{say("Needy (Miskin)")}</option>
                                <option value="collector">{say("Collector (Amil)")}</option>
                                <option value="convert">{say("New Muslim")}</option>
                                <option value="debt">{say("Debt Relief")}</option>
                                <option value="fisabilillah">{say("Fi Sabilillah")}</option>
                                <option value="traveler">{say("Traveler (Ibn Sabil)")}</option>
                                <option value="other">{say("Other")}</option>
                              </select>
                            </div>
                            <div className="flex items-end">
                              <Button
                                size="sm"
                                onClick={() => handleAddPayment(record.id)}
                                disabled={!(parseFloat(paymentData.amount) > 0) || !paymentData.recipient}
                                className="bg-emerald-700 hover:bg-emerald-800 gap-1 h-8 w-full"
                              >
                                <Plus className="h-3.5 w-3.5" /> {t.add}
                              </Button>
                            </div>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          )}

          {error && (
            <p className="text-sm text-red-500 text-center mt-4">{error}</p>
          )}
        </div>
      </main>

      {/* Certificate Preview Modal */}
      {certificateRecord && (
        <CertificatePreviewModal
          open={!!certificateRecord}
          onClose={() => setCertificateRecord(null)}
          result={recordToCertificateData(certificateRecord)}
          currency={certificateRecord.currency}
          nisabBasis={certificateRecord.nisab_basis}
          countryCode={certificateRecord.country}
          calculatedDate={certificateRecord.calculated_at}
          year={certificateRecord.year}
          elementId={`history-cert-${certificateRecord.id}`}
        />
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={t.deleteTitle}
        description={t.deleteDescription}
        confirmLabel={t.deleteConfirm}
        cancelLabel={t.deleteCancel}
        variant="danger"
        loading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={!!deletePaymentTarget}
        title={t.deletePaymentTitle || "Delete Payment"}
        description={t.deletePaymentDesc || "Are you sure you want to delete this payment record? This action cannot be undone."}
        confirmLabel={t.deleteConfirm}
        cancelLabel={t.deleteCancel}
        variant="danger"
        loading={isDeletingPayment}
        onConfirm={handleDeletePayment}
        onCancel={() => setDeletePaymentTarget(null)}
      />

      <Footer countryCode={formData.country} />
    </div>
  );
}
