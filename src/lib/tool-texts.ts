import type { TransLang } from "@/lib/islamic-content";

/** Words for the monthly timetable, the zakat reminder and the Quran bookmark. */
export const TOOL_TEXTS: Record<TransLang, {
  timetable: string; thisMonth: string; ramadan: string; previous: string; next: string; print: string;
  date: string; sunrise: string; fajr: string; dhuhr: string; asr: string; maghrib: string; isha: string;
  day: string; sehriEnds: string; iftar: string; note: string; ramadanNote: string;
  remind: string; remindText: string; google: string; otherCalendar: string; eventTitle: string;
  continueReading: string; verse: string; markHere: string; marked: string;
}> = {
  en: {
    timetable: "Monthly timetable", thisMonth: "Month", ramadan: "Ramadan", previous: "Previous month", next: "Next month", print: "Print or save as PDF",
    date: "Date", fajr: "Fajr", sunrise: "Sunrise", dhuhr: "Dhuhr", asr: "Asr", maghrib: "Maghrib", isha: "Isha",
    day: "Fast", sehriEnds: "Suhoor ends", iftar: "Iftar", note: "Calculated times. Your local mosque may differ by a few minutes.",
    ramadanNote: "Suhoor ends when Fajr begins: stop a few minutes early to be safe. The dates depend on the sighting of the moon.",
    remind: "Remind me next year", remindText: "Zakat falls due again after one lunar year", google: "Google Calendar", otherCalendar: "Other calendar (.ics)", eventTitle: "Zakat is due",
    continueReading: "Continue reading", verse: "Verse", markHere: "Mark where I stopped", marked: "You stopped here",
  },
  bn: {
    timetable: "মাসের সময়সূচি", thisMonth: "মাস", ramadan: "রমজান", previous: "আগের মাস", next: "পরের মাস", print: "প্রিন্ট বা PDF",
    date: "তারিখ", fajr: "ফজর", sunrise: "সূর্যোদয়", dhuhr: "যোহর", asr: "আসর", maghrib: "মাগরিব", isha: "এশা",
    day: "রোজা", sehriEnds: "সাহরির শেষ", iftar: "ইফতার", note: "হিসাব করা সময়। আপনার স্থানীয় মসজিদের সাথে কয়েক মিনিট পার্থক্য হতে পারে।",
    ramadanNote: "ফজর শুরু হলে সাহরির সময় শেষ: সতর্কতার জন্য কয়েক মিনিট আগে খাওয়া শেষ করুন। তারিখ চাঁদ দেখার ওপর নির্ভরশীল।",
    remind: "পরের বছর মনে করিয়ে দিন", remindText: "এক চান্দ্র বছর পর আবার যাকাত ফরজ হয়", google: "Google Calendar", otherCalendar: "অন্য ক্যালেন্ডার (.ics)", eventTitle: "যাকাত দেওয়ার সময় হয়েছে",
    continueReading: "যেখানে থেমেছিলেন", verse: "আয়াত", markHere: "এখানে থামলাম", marked: "এখানে থেমেছিলেন",
  },
  ur: {
    timetable: "ماہانہ اوقات", thisMonth: "مہینہ", ramadan: "رمضان", previous: "پچھلا مہینہ", next: "اگلا مہینہ", print: "پرنٹ یا PDF",
    date: "تاریخ", fajr: "فجر", sunrise: "طلوع آفتاب", dhuhr: "ظہر", asr: "عصر", maghrib: "مغرب", isha: "عشاء",
    day: "روزہ", sehriEnds: "سحری کا اختتام", iftar: "افطار", note: "حسابی اوقات۔ مقامی مسجد سے چند منٹ کا فرق ہو سکتا ہے۔",
    ramadanNote: "فجر شروع ہوتے ہی سحری ختم: احتیاطاً چند منٹ پہلے کھانا بند کریں۔ تاریخیں چاند دیکھنے پر موقوف ہیں۔",
    remind: "اگلے سال یاد دلائیں", remindText: "ایک قمری سال بعد زکوٰۃ دوبارہ فرض ہوتی ہے", google: "Google Calendar", otherCalendar: "دوسرا کیلنڈر (.ics)", eventTitle: "زکوٰۃ ادا کرنے کا وقت",
    continueReading: "پڑھنا جاری رکھیں", verse: "آیت", markHere: "یہاں رکا", marked: "آپ یہاں رکے تھے",
  },
  ar: {
    timetable: "جدول الشهر", thisMonth: "الشهر", ramadan: "رمضان", previous: "الشهر السابق", next: "الشهر التالي", print: "طباعة أو PDF",
    date: "التاريخ", fajr: "الفجر", sunrise: "الشروق", dhuhr: "الظهر", asr: "العصر", maghrib: "المغرب", isha: "العشاء",
    day: "الصوم", sehriEnds: "نهاية السحور", iftar: "الإفطار", note: "أوقات محسوبة، وقد تختلف عن مسجدك المحلي بضع دقائق.",
    ramadanNote: "ينتهي السحور بدخول الفجر: توقف قبله بدقائق احتياطاً. التواريخ مرتبطة برؤية الهلال.",
    remind: "ذكّرني العام القادم", remindText: "تجب الزكاة مرة أخرى بعد حول قمري", google: "Google Calendar", otherCalendar: "تقويم آخر (.ics)", eventTitle: "حان وقت الزكاة",
    continueReading: "تابع القراءة", verse: "الآية", markHere: "توقفت هنا", marked: "توقفت هنا سابقاً",
  },
  tr: {
    timetable: "Aylık vakitler", thisMonth: "Ay", ramadan: "Ramazan", previous: "Önceki ay", next: "Sonraki ay", print: "Yazdır veya PDF",
    date: "Tarih", fajr: "İmsak", sunrise: "Güneş", dhuhr: "Öğle", asr: "İkindi", maghrib: "Akşam", isha: "Yatsı",
    day: "Oruç", sehriEnds: "Sahur sonu", iftar: "İftar", note: "Hesaplanan vakitlerdir. Yerel caminizle birkaç dakika fark olabilir.",
    ramadanNote: "Sahur imsakla biter: tedbir için birkaç dakika önce bırakın. Tarihler hilalin görülmesine bağlıdır.",
    remind: "Gelecek yıl hatırlat", remindText: "Zekât bir kameri yıl sonra yeniden farz olur", google: "Google Takvim", otherCalendar: "Başka takvim (.ics)", eventTitle: "Zekât vakti geldi",
    continueReading: "Okumaya devam et", verse: "Ayet", markHere: "Burada kaldım", marked: "Burada kalmıştınız",
  },
  ms: {
    timetable: "Jadual bulanan", thisMonth: "Bulan", ramadan: "Ramadan", previous: "Bulan sebelum", next: "Bulan seterusnya", print: "Cetak atau PDF",
    date: "Tarikh", fajr: "Subuh", sunrise: "Syuruk", dhuhr: "Zohor", asr: "Asar", maghrib: "Maghrib", isha: "Isyak",
    day: "Puasa", sehriEnds: "Tamat sahur", iftar: "Berbuka", note: "Waktu yang dikira. Mungkin berbeza beberapa minit dengan masjid setempat.",
    ramadanNote: "Sahur tamat apabila masuk Subuh: berhenti beberapa minit awal. Tarikh bergantung pada rukyah anak bulan.",
    remind: "Ingatkan saya tahun depan", remindText: "Zakat wajib semula selepas setahun qamari", google: "Google Calendar", otherCalendar: "Kalendar lain (.ics)", eventTitle: "Masa membayar zakat",
    continueReading: "Sambung bacaan", verse: "Ayat", markHere: "Saya berhenti di sini", marked: "Anda berhenti di sini",
  },
  id: {
    timetable: "Jadwal bulanan", thisMonth: "Bulan", ramadan: "Ramadan", previous: "Bulan sebelumnya", next: "Bulan berikutnya", print: "Cetak atau PDF",
    date: "Tanggal", fajr: "Subuh", sunrise: "Terbit", dhuhr: "Zuhur", asr: "Asar", maghrib: "Magrib", isha: "Isya",
    day: "Puasa", sehriEnds: "Akhir sahur", iftar: "Buka puasa", note: "Waktu hasil perhitungan. Bisa berbeda beberapa menit dengan masjid setempat.",
    ramadanNote: "Sahur berakhir saat masuk Subuh: berhentilah beberapa menit lebih awal. Tanggal bergantung pada rukyat hilal.",
    remind: "Ingatkan saya tahun depan", remindText: "Zakat wajib lagi setelah satu tahun kamariah", google: "Google Calendar", otherCalendar: "Kalender lain (.ics)", eventTitle: "Waktunya membayar zakat",
    continueReading: "Lanjutkan membaca", verse: "Ayat", markHere: "Saya berhenti di sini", marked: "Anda berhenti di sini",
  },
};
