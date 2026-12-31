import type { TransLang } from "@/lib/islamic-content";

export const OFFLINE_TEXTS: Record<TransLang, {
  title: string; keep: string; keepAll: string; kept: string; remove: string; removeAll: string; confirm: string;
  stop: string; downloading: string; savedCount: string; reciter: string; about: string; wifi: string;
  noSpace: string; failed: string; ios: string;
}> = {
  en: {
    title: "Listen offline", keep: "Save for offline", keepAll: "Download the whole Quran", kept: "Saved for offline",
    remove: "Delete", removeAll: "Delete this reciter's downloads", confirm: "Press again to delete", stop: "Stop", downloading: "Downloading surah",
    savedCount: "surahs saved", reciter: "Reciter",
    about: "Saved surahs play without internet, with the Arabic text and the translation. Reading the translation aloud and the tafsir need internet.",
    wifi: "Wi-Fi is best. Keep this site open until the download finishes.",
    noSpace: "There is not enough free space on this device.", failed: "The download stopped. Check your internet and press again; finished surahs are kept.",
    ios: "On iPhone, add this site to the Home Screen, or the phone may delete what was saved.",
  },
  bn: {
    title: "অফলাইনে শুনুন", keep: "অফলাইনে রাখুন", keepAll: "পুরো কুরআন নামান", kept: "অফলাইনে আছে",
    remove: "মুছুন", removeAll: "এই ক্বারীর সব মুছুন", confirm: "মুছতে আবার চাপুন", stop: "থামান", downloading: "নামছে সূরা",
    savedCount: "টি সূরা নামানো আছে", reciter: "ক্বারী",
    about: "নামানো সূরা ইন্টারনেট ছাড়াই চলবে, আরবি আয়াত আর অনুবাদের লেখাসহ। অনুবাদ পড়ে শোনানো আর তাফসিরের জন্য ইন্টারনেট লাগবে।",
    wifi: "Wi-Fi থাকলে ভালো। নামানো শেষ না হওয়া পর্যন্ত সাইটটি খোলা রাখুন।",
    noSpace: "ফোনে যথেষ্ট খালি জায়গা নেই।", failed: "নামানো থেমে গেছে। ইন্টারনেট দেখে আবার চাপুন; যতটুকু নেমেছে থাকবে।",
    ios: "iPhone-এ সাইটটি Home Screen-এ যোগ করে রাখুন, না হলে ফোন নামানো অডিও মুছে দিতে পারে।",
  },
  ur: {
    title: "آف لائن سنیں", keep: "آف لائن کے لیے محفوظ کریں", keepAll: "پورا قرآن ڈاؤن لوڈ کریں", kept: "آف لائن محفوظ ہے",
    remove: "حذف کریں", removeAll: "اس قاری کی سب حذف کریں", confirm: "حذف کرنے کے لیے دوبارہ دبائیں", stop: "روکیں", downloading: "سورت ڈاؤن لوڈ ہو رہی ہے",
    savedCount: "سورتیں محفوظ ہیں", reciter: "قاری",
    about: "محفوظ سورتیں انٹرنیٹ کے بغیر چلتی ہیں، عربی متن اور ترجمے کے ساتھ۔ ترجمہ سننے اور تفسیر کے لیے انٹرنیٹ چاہیے۔",
    wifi: "وائی فائی بہتر ہے۔ ڈاؤن لوڈ مکمل ہونے تک سائٹ کھلی رکھیں۔",
    noSpace: "آلے میں کافی خالی جگہ نہیں ہے۔", failed: "ڈاؤن لوڈ رک گیا۔ انٹرنیٹ دیکھ کر دوبارہ دبائیں؛ مکمل سورتیں محفوظ رہیں گی۔",
    ios: "آئی فون پر سائٹ کو ہوم اسکرین میں شامل کریں، ورنہ فون محفوظ آڈیو حذف کر سکتا ہے۔",
  },
  ar: {
    title: "الاستماع دون إنترنت", keep: "احفظ للاستماع دون إنترنت", keepAll: "تنزيل القرآن كاملاً", kept: "محفوظة للاستماع دون إنترنت",
    remove: "حذف", removeAll: "حذف تنزيلات هذا القارئ", confirm: "اضغط مرة أخرى للحذف", stop: "إيقاف", downloading: "جارٍ تنزيل السورة",
    savedCount: "سور محفوظة", reciter: "القارئ",
    about: "السور المحفوظة تعمل دون إنترنت، مع النص العربي والترجمة. قراءة الترجمة صوتياً والتفسير يحتاجان إلى الإنترنت.",
    wifi: "يُفضَّل استخدام Wi-Fi. أبقِ الموقع مفتوحاً حتى ينتهي التنزيل.",
    noSpace: "لا توجد مساحة كافية في الجهاز.", failed: "توقف التنزيل. تحقق من الإنترنت واضغط مرة أخرى؛ السور المكتملة محفوظة.",
    ios: "على iPhone أضف الموقع إلى الشاشة الرئيسية، وإلا قد يحذف الهاتف ما تم حفظه.",
  },
  tr: {
    title: "Çevrimdışı dinle", keep: "Çevrimdışı için kaydet", keepAll: "Kur'an'ın tamamını indir", kept: "Çevrimdışı kaydedildi",
    remove: "Sil", removeAll: "Bu kârinin indirmelerini sil", confirm: "Silmek için tekrar basın", stop: "Durdur", downloading: "İndirilen sure",
    savedCount: "sure kayıtlı", reciter: "Kâri",
    about: "Kayıtlı sureler Arapça metin ve mealiyle internetsiz çalışır. Mealin sesli okunması ve tefsir için internet gerekir.",
    wifi: "Wi-Fi tercih edin. İndirme bitene kadar siteyi açık tutun.",
    noSpace: "Cihazda yeterli boş yer yok.", failed: "İndirme durdu. İnternetinizi kontrol edip tekrar basın; biten sureler kalır.",
    ios: "iPhone'da siteyi Ana Ekrana ekleyin, yoksa telefon kaydedilenleri silebilir.",
  },
  ms: {
    title: "Dengar luar talian", keep: "Simpan untuk luar talian", keepAll: "Muat turun seluruh al-Quran", kept: "Disimpan untuk luar talian",
    remove: "Padam", removeAll: "Padam muat turun qari ini", confirm: "Tekan sekali lagi untuk padam", stop: "Henti", downloading: "Memuat turun surah",
    savedCount: "surah disimpan", reciter: "Qari",
    about: "Surah yang disimpan boleh dimainkan tanpa internet, bersama teks Arab dan terjemahan. Bacaan suara terjemahan dan tafsir memerlukan internet.",
    wifi: "Sebaiknya guna Wi-Fi. Biarkan laman ini terbuka sehingga muat turun selesai.",
    noSpace: "Ruang kosong pada peranti tidak mencukupi.", failed: "Muat turun terhenti. Semak internet dan tekan lagi; surah yang selesai kekal.",
    ios: "Pada iPhone, tambahkan laman ini ke Skrin Utama, jika tidak telefon mungkin memadam simpanan.",
  },
  id: {
    title: "Dengarkan offline", keep: "Simpan untuk offline", keepAll: "Unduh seluruh Al-Quran", kept: "Tersimpan untuk offline",
    remove: "Hapus", removeAll: "Hapus unduhan qari ini", confirm: "Tekan lagi untuk menghapus", stop: "Berhenti", downloading: "Mengunduh surah",
    savedCount: "surah tersimpan", reciter: "Qari",
    about: "Surah yang tersimpan bisa diputar tanpa internet, beserta teks Arab dan terjemahan. Pembacaan terjemahan dan tafsir memerlukan internet.",
    wifi: "Sebaiknya pakai Wi-Fi. Biarkan situs ini terbuka sampai unduhan selesai.",
    noSpace: "Ruang kosong di perangkat tidak cukup.", failed: "Unduhan berhenti. Periksa internet lalu tekan lagi; surah yang selesai tetap tersimpan.",
    ios: "Di iPhone, tambahkan situs ini ke Layar Utama, jika tidak ponsel bisa menghapus simpanan.",
  },
};
