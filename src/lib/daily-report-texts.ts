import type { TransLang } from "@/lib/islamic-content";
import type { DailyKey } from "@/lib/daily-report";

export const DAILY_LOCALES: Record<TransLang, string> = { en: "en-GB", bn: "bn-BD", ur: "ur-PK", ar: "ar-SA-u-ca-gregory", tr: "tr-TR", ms: "ms-MY", id: "id-ID" };

/** Writes a number with the digits of the report's language, without thousands marks. */
export const dailyNumber = (lang: TransLang) => {
  const format = new Intl.NumberFormat(DAILY_LOCALES[lang], { useGrouping: false, maximumFractionDigits: 2 });
  return (value: number) => format.format(value);
};

export const DAILY_TEXTS: Record<TransLang, {
  title: string;
  subtitle: string;
  name: string;
  dayTab: string;
  monthTab: string;
  date: string;
  previous: string;
  next: string;
  note: string;
  notePlaceholder: string;
  fromApp: string;
  saving: string;
  savedAccount: string;
  savedDevice: string;
  download: string;
  preparing: string;
  pdfFailed: string;
  total: string;
  average: string;
  daysFilled: string;
  /** Long label, then the short one that heads a column. */
  fields: Record<DailyKey, [string, string]>;
}> = {
  en: { title: "Daily Report", subtitle: "Write down each day's worship, study and good deeds, and look back over the month.", name: "Name", dayTab: "One day", monthTab: "Month sheet", date: "Date", previous: "Previous", next: "Next", note: "What I did today", notePlaceholder: "Work, visits, anything worth remembering", fromApp: "from your trackers", saving: "Saving…", savedAccount: "Saved to your account", savedDevice: "Saved on this device", download: "Download PDF", preparing: "Preparing…", pdfFailed: "Could not make the PDF. Please try again.", total: "Total", average: "Daily average", daysFilled: "Days filled: {n}",
    fields: { fard: ["Fard prayers", "Fard"], jamaah: ["Prayed in jamaah", "Jamaah"], nafl: ["Tahajjud or nafl", "Nafl"], quran: ["Quran study (ayahs)", "Quran"], hadith: ["Hadith read", "Hadith"], books: ["Islamic books (pages)", "Books"], study: ["Study or work learning (hours)", "Study"], tasbih: ["Dhikr count", "Dhikr"], sadaqah: ["Sadaqah", "Sadaqah"], dawah: ["People invited to good", "Dawah"], help: ["Helped someone", "Help"], family: ["Time with family", "Family"], exercise: ["Exercise (minutes)", "Exercise"], sleep: ["Sleep (hours)", "Sleep"], news: ["Read the news", "News"], review: ["Self-review", "Review"] } },
  bn: { title: "দৈনিক আমল রিপোর্ট", subtitle: "প্রতিদিনের ইবাদত, পড়াশোনা আর ভালো কাজ লিখে রাখুন, মাস শেষে ফিরে দেখুন।", name: "নাম", dayTab: "এক দিন", monthTab: "মাসের পাতা", date: "তারিখ", previous: "আগের", next: "পরের", note: "আজ যা যা করলাম", notePlaceholder: "কাজ, সাক্ষাৎ, মনে রাখার মতো যা কিছু", fromApp: "অ্যাপের রেকর্ড থেকে", saving: "সেভ হচ্ছে…", savedAccount: "আপনার অ্যাকাউন্টে সেভ হয়েছে", savedDevice: "এই ডিভাইসে রাখা হয়েছে", download: "PDF ডাউনলোড", preparing: "তৈরি হচ্ছে…", pdfFailed: "PDF তৈরি করা যায়নি। আবার চেষ্টা করুন।", total: "মোট", average: "দৈনিক গড়", daysFilled: "লেখা হয়েছে {n} দিন",
    fields: { fard: ["ফরজ নামাজ (ওয়াক্ত)", "ফরজ"], jamaah: ["জামাতে নামাজ (ওয়াক্ত)", "জামাত"], nafl: ["তাহাজ্জুদ বা নফল", "নফল"], quran: ["কুরআন অধ্যয়ন (আয়াত)", "কুরআন"], hadith: ["হাদিস অধ্যয়ন (টি)", "হাদিস"], books: ["ইসলামী বই (পৃষ্ঠা)", "বই"], study: ["পড়াশোনা বা পেশার পড়া (ঘণ্টা)", "পড়া"], tasbih: ["তাসবিহ ও যিকির (বার)", "যিকির"], sadaqah: ["দান-সদকা (টাকা)", "দান"], dawah: ["ভালোর পথে ডেকেছি (জন)", "দাওয়াত"], help: ["কারো উপকার করেছি", "উপকার"], family: ["পরিবারকে সময় দিয়েছি", "পরিবার"], exercise: ["শরীরচর্চা (মিনিট)", "ব্যায়াম"], sleep: ["ঘুম (ঘণ্টা)", "ঘুম"], news: ["খবর পড়েছি", "খবর"], review: ["আত্মপর্যালোচনা", "পর্যালোচনা"] } },
  ur: { title: "روزانہ رپورٹ", subtitle: "ہر دن کی عبادت، مطالعہ اور نیک کام لکھیں اور مہینے پر نظر ڈالیں۔", name: "نام", dayTab: "ایک دن", monthTab: "ماہانہ صفحہ", date: "تاریخ", previous: "پچھلا", next: "اگلا", note: "آج میں نے کیا کیا", notePlaceholder: "کام، ملاقاتیں، یاد رکھنے کی باتیں", fromApp: "ایپ کے ریکارڈ سے", saving: "محفوظ ہو رہا ہے…", savedAccount: "آپ کے اکاؤنٹ میں محفوظ", savedDevice: "اس ڈیوائس پر محفوظ", download: "PDF ڈاؤن لوڈ", preparing: "تیار ہو رہا ہے…", pdfFailed: "PDF نہیں بن سکی۔ دوبارہ کوشش کریں۔", total: "کل", average: "روزانہ اوسط", daysFilled: "بھرے گئے دن: {n}",
    fields: { fard: ["فرض نمازیں", "فرض"], jamaah: ["جماعت سے", "جماعت"], nafl: ["تہجد یا نفل", "نفل"], quran: ["قرآن مطالعہ (آیات)", "قرآن"], hadith: ["حدیث مطالعہ", "حدیث"], books: ["اسلامی کتب (صفحات)", "کتب"], study: ["تعلیم (گھنٹے)", "تعلیم"], tasbih: ["ذکر (تعداد)", "ذکر"], sadaqah: ["صدقہ", "صدقہ"], dawah: ["نیکی کی دعوت (افراد)", "دعوت"], help: ["کسی کی مدد", "مدد"], family: ["گھر والوں کو وقت", "گھر"], exercise: ["ورزش (منٹ)", "ورزش"], sleep: ["نیند (گھنٹے)", "نیند"], news: ["خبریں پڑھیں", "خبریں"], review: ["محاسبہ", "محاسبہ"] } },
  ar: { title: "التقرير اليومي", subtitle: "دوّن عبادتك ومطالعتك وأعمال الخير كل يوم، وراجع شهرك.", name: "الاسم", dayTab: "يوم واحد", monthTab: "صفحة الشهر", date: "التاريخ", previous: "السابق", next: "التالي", note: "ماذا فعلت اليوم", notePlaceholder: "عمل، زيارات، ما يستحق التذكر", fromApp: "من سجلاتك", saving: "جارٍ الحفظ…", savedAccount: "حُفظ في حسابك", savedDevice: "حُفظ على هذا الجهاز", download: "تنزيل PDF", preparing: "جارٍ التحضير…", pdfFailed: "تعذّر إنشاء ملف PDF. حاول مرة أخرى.", total: "المجموع", average: "المتوسط اليومي", daysFilled: "أيام مسجلة: {n}",
    fields: { fard: ["الصلوات المفروضة", "الفرض"], jamaah: ["في جماعة", "الجماعة"], nafl: ["تهجد أو نافلة", "النفل"], quran: ["ورد القرآن (آيات)", "القرآن"], hadith: ["أحاديث قرأتها", "الحديث"], books: ["كتب إسلامية (صفحات)", "الكتب"], study: ["الدراسة (ساعات)", "الدراسة"], tasbih: ["الذكر (عدد)", "الذكر"], sadaqah: ["الصدقة", "الصدقة"], dawah: ["دعوت إلى الخير (أشخاص)", "الدعوة"], help: ["أعنت أحدًا", "العون"], family: ["وقت مع الأسرة", "الأسرة"], exercise: ["الرياضة (دقائق)", "الرياضة"], sleep: ["النوم (ساعات)", "النوم"], news: ["قرأت الأخبار", "الأخبار"], review: ["محاسبة النفس", "المحاسبة"] } },
  tr: { title: "Günlük Rapor", subtitle: "Her günün ibadet, okuma ve iyiliklerini yazın, ayın sonunda geriye bakın.", name: "Ad", dayTab: "Bir gün", monthTab: "Aylık sayfa", date: "Tarih", previous: "Önceki", next: "Sonraki", note: "Bugün neler yaptım", notePlaceholder: "İşler, ziyaretler, hatırlamaya değer her şey", fromApp: "kayıtlarınızdan", saving: "Kaydediliyor…", savedAccount: "Hesabınıza kaydedildi", savedDevice: "Bu cihaza kaydedildi", download: "PDF indir", preparing: "Hazırlanıyor…", pdfFailed: "PDF oluşturulamadı. Lütfen tekrar deneyin.", total: "Toplam", average: "Günlük ortalama", daysFilled: "Doldurulan gün: {n}",
    fields: { fard: ["Farz namazlar", "Farz"], jamaah: ["Cemaatle", "Cemaat"], nafl: ["Teheccüd veya nafile", "Nafile"], quran: ["Kur'an (ayet)", "Kur'an"], hadith: ["Okunan hadis", "Hadis"], books: ["İslami kitap (sayfa)", "Kitap"], study: ["Ders çalışma (saat)", "Ders"], tasbih: ["Zikir sayısı", "Zikir"], sadaqah: ["Sadaka", "Sadaka"], dawah: ["İyiliğe davet (kişi)", "Davet"], help: ["Birine yardım", "Yardım"], family: ["Aileye vakit", "Aile"], exercise: ["Egzersiz (dakika)", "Spor"], sleep: ["Uyku (saat)", "Uyku"], news: ["Haber okuma", "Haber"], review: ["Nefis muhasebesi", "Muhasebe"] } },
  ms: { title: "Laporan Harian", subtitle: "Catat ibadah, bacaan dan kebaikan setiap hari, dan lihat semula sebulan.", name: "Nama", dayTab: "Satu hari", monthTab: "Helaian bulan", date: "Tarikh", previous: "Sebelum", next: "Seterusnya", note: "Apa yang saya buat hari ini", notePlaceholder: "Kerja, lawatan, apa sahaja yang patut diingat", fromApp: "daripada rekod anda", saving: "Menyimpan…", savedAccount: "Disimpan ke akaun anda", savedDevice: "Disimpan pada peranti ini", download: "Muat turun PDF", preparing: "Menyediakan…", pdfFailed: "PDF tidak dapat dibuat. Sila cuba lagi.", total: "Jumlah", average: "Purata harian", daysFilled: "Hari diisi: {n}",
    fields: { fard: ["Solat fardu", "Fardu"], jamaah: ["Berjemaah", "Jemaah"], nafl: ["Tahajud atau sunat", "Sunat"], quran: ["Al-Quran (ayat)", "Quran"], hadith: ["Hadis dibaca", "Hadis"], books: ["Buku Islam (muka surat)", "Buku"], study: ["Belajar (jam)", "Belajar"], tasbih: ["Bilangan zikir", "Zikir"], sadaqah: ["Sedekah", "Sedekah"], dawah: ["Ajak kebaikan (orang)", "Dakwah"], help: ["Membantu seseorang", "Bantu"], family: ["Masa bersama keluarga", "Keluarga"], exercise: ["Senaman (minit)", "Senam"], sleep: ["Tidur (jam)", "Tidur"], news: ["Baca berita", "Berita"], review: ["Muhasabah diri", "Muhasabah"] } },
  id: { title: "Laporan Harian", subtitle: "Catat ibadah, bacaan, dan kebaikan setiap hari, lalu tinjau sebulan.", name: "Nama", dayTab: "Satu hari", monthTab: "Lembar bulanan", date: "Tanggal", previous: "Sebelumnya", next: "Berikutnya", note: "Apa yang saya lakukan hari ini", notePlaceholder: "Pekerjaan, kunjungan, hal yang layak diingat", fromApp: "dari catatan Anda", saving: "Menyimpan…", savedAccount: "Tersimpan di akun Anda", savedDevice: "Tersimpan di perangkat ini", download: "Unduh PDF", preparing: "Menyiapkan…", pdfFailed: "PDF tidak dapat dibuat. Silakan coba lagi.", total: "Jumlah", average: "Rata-rata harian", daysFilled: "Hari terisi: {n}",
    fields: { fard: ["Salat fardu", "Fardu"], jamaah: ["Berjamaah", "Jamaah"], nafl: ["Tahajud atau sunah", "Sunah"], quran: ["Al-Quran (ayat)", "Quran"], hadith: ["Hadis dibaca", "Hadis"], books: ["Buku Islam (halaman)", "Buku"], study: ["Belajar (jam)", "Belajar"], tasbih: ["Jumlah zikir", "Zikir"], sadaqah: ["Sedekah", "Sedekah"], dawah: ["Ajakan kebaikan (orang)", "Dakwah"], help: ["Menolong orang", "Tolong"], family: ["Waktu bersama keluarga", "Keluarga"], exercise: ["Olahraga (menit)", "Olahraga"], sleep: ["Tidur (jam)", "Tidur"], news: ["Membaca berita", "Berita"], review: ["Muhasabah diri", "Muhasabah"] } },
};
