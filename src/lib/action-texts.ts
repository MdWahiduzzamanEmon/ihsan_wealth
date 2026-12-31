import type { TransLang } from "@/lib/islamic-content";

/** Words for saving, replacing and the Friday card. */
export const ACTION_TEXTS: Record<TransLang, {
  saveFailed: string;
  retry: string;
  replaceTitle: string;
  replaceBody: string;
  replace: string;
  cancel: string;
  dhuhrInstead: string;
  showName: string;
  loadFailed: string;
  signOutFailed: string;
}> = {
  en: { saveFailed: "Could not save. Check your connection and try again.", retry: "Try again", replaceTitle: "Replace this year's record?", replaceBody: "You already saved a zakat calculation for this year. Saving replaces it and clears its paid mark. Your listed payments stay.", replace: "Replace", cancel: "Cancel", dhuhrInstead: "I prayed Dhuhr instead", showName: "Show my name to others on this board", loadFailed: "Could not load your records. Check your connection.", signOutFailed: "Could not sign out. Check your connection and try again." },
  bn: { saveFailed: "সেভ হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।", retry: "আবার চেষ্টা করুন", replaceTitle: "এই বছরের হিসাবটা বদলাবেন?", replaceBody: "এই বছরের যাকাতের হিসাব আগেই সেভ করা আছে। সেভ করলে পুরোনোটা বদলে যাবে আর \"পরিশোধিত\" চিহ্ন উঠে যাবে। দেওয়া টাকার তালিকা থাকবে।", replace: "বদলান", cancel: "বাতিল", dhuhrInstead: "জোহর পড়েছি", showName: "এই তালিকায় অন্যদের আমার নাম দেখান", loadFailed: "আপনার রেকর্ড আনা গেল না। ইন্টারনেট দেখুন।", signOutFailed: "সাইন আউট করা যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।" },
  ur: { saveFailed: "محفوظ نہیں ہوا۔ انٹرنیٹ دیکھ کر دوبارہ کوشش کریں۔", retry: "دوبارہ کوشش کریں", replaceTitle: "اس سال کا حساب بدلیں؟", replaceBody: "اس سال کا زکاۃ حساب پہلے سے محفوظ ہے۔ محفوظ کرنے سے وہ بدل جائے گا اور ادا شدہ کا نشان ہٹ جائے گا۔ ادائیگیوں کی فہرست رہے گی۔", replace: "بدلیں", cancel: "منسوخ", dhuhrInstead: "میں نے ظہر پڑھی", showName: "اس فہرست میں دوسروں کو میرا نام دکھائیں", loadFailed: "ریکارڈ لوڈ نہیں ہوئے۔ انٹرنیٹ دیکھیں۔", signOutFailed: "سائن آؤٹ نہیں ہو سکا۔ کنکشن دیکھ کر دوبارہ کوشش کریں۔" },
  ar: { saveFailed: "تعذّر الحفظ. تحقق من الاتصال وحاول مجددًا.", retry: "حاول مجددًا", replaceTitle: "استبدال سجل هذا العام؟", replaceBody: "حفظت حساب زكاة لهذا العام من قبل. الحفظ يستبدله ويزيل علامة «مدفوع». تبقى الدفعات المسجلة.", replace: "استبدال", cancel: "إلغاء", dhuhrInstead: "صليت الظهر بدلًا منها", showName: "أظهر اسمي للآخرين في هذه القائمة", loadFailed: "تعذّر تحميل سجلاتك. تحقق من الاتصال.", signOutFailed: "تعذّر تسجيل الخروج. تحقق من الاتصال وحاول مرة أخرى." },
  tr: { saveFailed: "Kaydedilemedi. Bağlantınızı kontrol edip tekrar deneyin.", retry: "Tekrar dene", replaceTitle: "Bu yılın kaydı değiştirilsin mi?", replaceBody: "Bu yıl için zaten bir zekât hesabı kaydettiniz. Kaydederseniz yenisiyle değişir ve ödendi işareti kalkar. Ödeme listeniz kalır.", replace: "Değiştir", cancel: "Vazgeç", dhuhrInstead: "Bunun yerine öğle kıldım", showName: "Adımı bu listede başkalarına göster", loadFailed: "Kayıtlarınız yüklenemedi. Bağlantınızı kontrol edin.", signOutFailed: "Çıkış yapılamadı. Bağlantınızı kontrol edip tekrar deneyin." },
  ms: { saveFailed: "Tidak dapat disimpan. Semak sambungan dan cuba lagi.", retry: "Cuba lagi", replaceTitle: "Ganti rekod tahun ini?", replaceBody: "Anda sudah menyimpan kiraan zakat tahun ini. Menyimpan akan menggantikannya dan membuang tanda dibayar. Senarai bayaran kekal.", replace: "Ganti", cancel: "Batal", dhuhrInstead: "Saya solat Zuhur", showName: "Tunjukkan nama saya kepada orang lain", loadFailed: "Rekod anda tidak dapat dimuatkan. Semak sambungan.", signOutFailed: "Tidak dapat log keluar. Semak sambungan anda dan cuba lagi." },
  id: { saveFailed: "Gagal menyimpan. Periksa koneksi lalu coba lagi.", retry: "Coba lagi", replaceTitle: "Ganti catatan tahun ini?", replaceBody: "Anda sudah menyimpan perhitungan zakat tahun ini. Menyimpan akan menggantinya dan menghapus tanda lunas. Daftar pembayaran tetap ada.", replace: "Ganti", cancel: "Batal", dhuhrInstead: "Saya salat Zuhur", showName: "Tampilkan nama saya kepada orang lain", loadFailed: "Catatan Anda gagal dimuat. Periksa koneksi.", signOutFailed: "Tidak dapat keluar. Periksa koneksi Anda lalu coba lagi." },
};

export const ACTION_REMOVE: Record<TransLang, string> = { en: "Remove", bn: "মুছুন", ur: "ہٹائیں", ar: "حذف", tr: "Sil", ms: "Buang", id: "Hapus" };
