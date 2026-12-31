import type { TransLang } from "@/lib/islamic-content";

/** `{name}` marks are filled in by `fill`. */
export const REPORT_TEXTS: Record<TransLang, {
  title: string;
  periods: { month: string; lastMonth: string; year: string };
  print: string;
  salat: string;
  prayed: string;
  onTime: string;
  late: string;
  missed: string;
  unmarked: string;
  jamaah: string;
  strongest: string;
  weakest: string;
  daysHint: string;
  noSalat: string;
  zakat: string;
  due: string;
  paid: string;
  left: string;
  allPaid: string;
  noZakat: string;
  calculate: string;
  sadaqah: string;
  gifts: string;
  more: string;
  less: string;
  same: string;
  noSadaqah: string;
  dhikr: string;
  dhikrDays: string;
  noDhikr: string;
}> = {
  en: { title: "Your report", periods: { month: "This month", lastMonth: "Last month", year: "This year" }, print: "Print or save as PDF", salat: "Prayers", prayed: "{n} of {m} fard prayers prayed", onTime: "on time", late: "late", missed: "missed", unmarked: "not marked", jamaah: "{n} in jamaah", strongest: "Strongest: {p}", weakest: "Needs care: {p}", daysHint: "Each square is a day. The darker it is, the more prayers were prayed.", noSalat: "No prayers marked in this period.", zakat: "Zakat {year}", due: "Due", paid: "Paid", left: "Left to pay", allPaid: "Fully paid, alhamdulillah.", noZakat: "Not calculated yet this year.", calculate: "Calculate zakat", sadaqah: "Sadaqah", gifts: "{n} gifts", more: "{x} more than the period before", less: "{x} less than the period before", same: "The same as the period before", noSadaqah: "No sadaqah recorded in this period.", dhikr: "Dhikr", dhikrDays: "over {n} days", noDhikr: "No tasbih saved in this period." },
  bn: { title: "আপনার রিপোর্ট", periods: { month: "এই মাস", lastMonth: "গত মাস", year: "এই বছর" }, print: "প্রিন্ট বা PDF করুন", salat: "নামাজ", prayed: "{m} ওয়াক্ত ফরজের মধ্যে {n} ওয়াক্ত পড়েছেন", onTime: "সময়মতো", late: "দেরিতে", missed: "ছুটে গেছে", unmarked: "টিক দেওয়া হয়নি", jamaah: "জামাতে {n} ওয়াক্ত", strongest: "সবচেয়ে ভালো: {p}", weakest: "যত্ন দরকার: {p}", daysHint: "প্রতিটা ঘর একটা দিন। যত গাঢ়, তত বেশি ওয়াক্ত পড়া হয়েছে।", noSalat: "এই সময়ে কোনো নামাজ টিক দেওয়া হয়নি।", zakat: "যাকাত {year}", due: "দিতে হবে", paid: "দিয়েছেন", left: "বাকি", allPaid: "পুরোটা আদায় হয়েছে, আলহামদুলিল্লাহ।", noZakat: "এই বছরের হিসাব এখনো করা হয়নি।", calculate: "যাকাত হিসাব করুন", sadaqah: "সদকা", gifts: "{n} বার দান", more: "আগের সময়ের চেয়ে {x} বেশি", less: "আগের সময়ের চেয়ে {x} কম", same: "আগের সময়ের সমান", noSadaqah: "এই সময়ে কোনো সদকা লেখা হয়নি।", dhikr: "যিকির", dhikrDays: "{n} দিনে", noDhikr: "এই সময়ে কোনো তাসবিহ সেভ হয়নি।" },
  ur: { title: "آپ کی رپورٹ", periods: { month: "اس ماہ", lastMonth: "پچھلا ماہ", year: "اس سال" }, print: "پرنٹ یا PDF", salat: "نماز", prayed: "{m} فرض نمازوں میں سے {n} پڑھیں", onTime: "وقت پر", late: "تاخیر سے", missed: "قضا", unmarked: "درج نہیں", jamaah: "جماعت سے {n}", strongest: "سب سے بہتر: {p}", weakest: "توجہ درکار: {p}", daysHint: "ہر خانہ ایک دن ہے۔ جتنا گہرا، اتنی زیادہ نمازیں۔", noSalat: "اس مدت میں کوئی نماز درج نہیں۔", zakat: "زکاۃ {year}", due: "واجب", paid: "ادا", left: "باقی", allPaid: "پوری ادا ہو گئی، الحمدللہ۔", noZakat: "اس سال ابھی حساب نہیں ہوا۔", calculate: "زکاۃ کا حساب", sadaqah: "صدقہ", gifts: "{n} عطیات", more: "پچھلی مدت سے {x} زیادہ", less: "پچھلی مدت سے {x} کم", same: "پچھلی مدت کے برابر", noSadaqah: "اس مدت میں کوئی صدقہ درج نہیں۔", dhikr: "ذکر", dhikrDays: "{n} دنوں میں", noDhikr: "اس مدت میں کوئی تسبیح محفوظ نہیں۔" },
  ar: { title: "تقريرك", periods: { month: "هذا الشهر", lastMonth: "الشهر الماضي", year: "هذه السنة" }, print: "طباعة أو حفظ PDF", salat: "الصلوات", prayed: "صليت {n} من {m} صلاة مفروضة", onTime: "في وقتها", late: "متأخرة", missed: "فائتة", unmarked: "غير مسجلة", jamaah: "{n} في جماعة", strongest: "الأفضل: {p}", weakest: "تحتاج عناية: {p}", daysHint: "كل مربع يوم. كلما كان أغمق زادت الصلوات.", noSalat: "لا صلوات مسجلة في هذه المدة.", zakat: "زكاة {year}", due: "الواجب", paid: "المدفوع", left: "المتبقي", allPaid: "أُديت كاملة، الحمد لله.", noZakat: "لم تُحسب بعد هذه السنة.", calculate: "احسب الزكاة", sadaqah: "الصدقة", gifts: "{n} صدقات", more: "أكثر من المدة السابقة بـ {x}", less: "أقل من المدة السابقة بـ {x}", same: "مثل المدة السابقة", noSadaqah: "لا صدقة مسجلة في هذه المدة.", dhikr: "الذكر", dhikrDays: "في {n} أيام", noDhikr: "لا تسبيح محفوظ في هذه المدة." },
  tr: { title: "Raporunuz", periods: { month: "Bu ay", lastMonth: "Geçen ay", year: "Bu yıl" }, print: "Yazdır veya PDF kaydet", salat: "Namazlar", prayed: "{m} farz namazdan {n} tanesi kılındı", onTime: "vaktinde", late: "geç", missed: "kaçırıldı", unmarked: "işaretlenmedi", jamaah: "{n} cemaatle", strongest: "En iyisi: {p}", weakest: "Özen isteyen: {p}", daysHint: "Her kare bir gündür. Ne kadar koyuysa o kadar çok namaz kılınmıştır.", noSalat: "Bu dönemde işaretlenen namaz yok.", zakat: "Zekât {year}", due: "Ödenecek", paid: "Ödenen", left: "Kalan", allPaid: "Tamamı ödendi, elhamdülillah.", noZakat: "Bu yıl henüz hesaplanmadı.", calculate: "Zekât hesapla", sadaqah: "Sadaka", gifts: "{n} bağış", more: "Önceki döneme göre {x} fazla", less: "Önceki döneme göre {x} az", same: "Önceki dönemle aynı", noSadaqah: "Bu dönemde sadaka kaydı yok.", dhikr: "Zikir", dhikrDays: "{n} günde", noDhikr: "Bu dönemde kayıtlı tesbih yok." },
  ms: { title: "Laporan anda", periods: { month: "Bulan ini", lastMonth: "Bulan lepas", year: "Tahun ini" }, print: "Cetak atau simpan PDF", salat: "Solat", prayed: "{n} daripada {m} solat fardu ditunaikan", onTime: "tepat waktu", late: "lewat", missed: "tertinggal", unmarked: "tidak ditanda", jamaah: "{n} berjemaah", strongest: "Paling baik: {p}", weakest: "Perlu dijaga: {p}", daysHint: "Setiap petak ialah satu hari. Lebih gelap bermakna lebih banyak solat.", noSalat: "Tiada solat ditanda dalam tempoh ini.", zakat: "Zakat {year}", due: "Perlu dibayar", paid: "Sudah dibayar", left: "Baki", allPaid: "Telah dibayar penuh, alhamdulillah.", noZakat: "Belum dikira tahun ini.", calculate: "Kira zakat", sadaqah: "Sedekah", gifts: "{n} sedekah", more: "{x} lebih daripada tempoh sebelumnya", less: "{x} kurang daripada tempoh sebelumnya", same: "Sama seperti tempoh sebelumnya", noSadaqah: "Tiada sedekah direkod dalam tempoh ini.", dhikr: "Zikir", dhikrDays: "dalam {n} hari", noDhikr: "Tiada tasbih disimpan dalam tempoh ini." },
  id: { title: "Laporan Anda", periods: { month: "Bulan ini", lastMonth: "Bulan lalu", year: "Tahun ini" }, print: "Cetak atau simpan PDF", salat: "Salat", prayed: "{n} dari {m} salat fardu ditunaikan", onTime: "tepat waktu", late: "terlambat", missed: "terlewat", unmarked: "belum ditandai", jamaah: "{n} berjamaah", strongest: "Paling baik: {p}", weakest: "Perlu dijaga: {p}", daysHint: "Setiap kotak adalah satu hari. Makin gelap, makin banyak salat.", noSalat: "Belum ada salat ditandai pada periode ini.", zakat: "Zakat {year}", due: "Wajib dibayar", paid: "Sudah dibayar", left: "Sisa", allPaid: "Sudah lunas, alhamdulillah.", noZakat: "Belum dihitung tahun ini.", calculate: "Hitung zakat", sadaqah: "Sedekah", gifts: "{n} sedekah", more: "{x} lebih banyak dari periode sebelumnya", less: "{x} lebih sedikit dari periode sebelumnya", same: "Sama dengan periode sebelumnya", noSadaqah: "Belum ada sedekah pada periode ini.", dhikr: "Zikir", dhikrDays: "dalam {n} hari", noDhikr: "Belum ada tasbih tersimpan pada periode ini." },
};

export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ""));
