// Duas for the months up to Ramadan and around the daily prayer. Arabic and grading were checked against
// the collections named in `source`; a weak narration says so on the card.
import type { Dua } from "@/lib/duas-data";
import type { TransLang } from "@/lib/islamic-content";

/** When the dua is read, in every language the app speaks. */
const note = (en: string, bn: string, ur: string, ar: string, tr: string, ms: string, id: string): Record<TransLang, string> =>
  ({ en, bn, ur, ar, tr, ms, id });

export const RAJAB_DUA: Dua = {
  id: "rajab-shaban",
  arabic: "اللَّهُمَّ بَارِكْ لَنَا فِي رَجَبٍ وَشَعْبَانَ، وَبَلِّغْنَا رَمَضَانَ",
  transliteration: "Allahumma barik lana fi Rajabin wa Sha'bana, wa ballighna Ramadan.",
  translation: "O Allah, bless us in Rajab and Sha'ban, and let us reach Ramadan.",
  translations: {
    bn: "হে আল্লাহ, রজব ও শাবান মাসে আমাদের বরকত দিন এবং আমাদের রমজান পর্যন্ত পৌঁছে দিন।",
    ur: "اے اللہ، ہمیں رجب اور شعبان میں برکت دے اور ہمیں رمضان تک پہنچا دے۔",
    ar: "اللهم بارك لنا في رجب وشعبان وبلغنا رمضان.",
    tr: "Allah'ım, Recep ve Şaban'ı bize mübarek kıl ve bizi Ramazan'a ulaştır.",
    ms: "Ya Allah, berkatilah kami pada bulan Rejab dan Syaaban, dan sampaikanlah kami ke bulan Ramadan.",
    id: "Ya Allah, berkahilah kami di bulan Rajab dan Sya'ban, dan sampaikanlah kami ke bulan Ramadan.",
  },
  note: note(
    "In Rajab and Sha'ban. The chain of this narration is weak; it may be read as a general dua.",
    "রজব ও শাবান মাসে। বর্ণনাটির সনদ দুর্বল; সাধারণ দু'আ হিসেবে পড়া যায়।",
    "رجب اور شعبان میں۔ اس روایت کی سند کمزور ہے؛ عام دعا کے طور پر پڑھ سکتے ہیں۔",
    "في رجب وشعبان. إسناد هذه الرواية ضعيف، ويجوز الدعاء به دعاءً عامًّا.",
    "Recep ve Şaban aylarında. Rivayetin senedi zayıftır; genel bir dua olarak okunabilir.",
    "Pada bulan Rejab dan Syaaban. Sanad riwayat ini lemah; boleh dibaca sebagai doa umum.",
    "Pada bulan Rajab dan Sya'ban. Sanad riwayat ini lemah; boleh dibaca sebagai doa umum.",
  ),
  source: "Al-Bayhaqi (Shu'ab al-Iman 3534), At-Tabarani (Al-Awsat 3939) — weak chain",
  category: "ramadan",
};

export const MORE_DUAS: Dua[] = [
  // ── Rajab, Sha'ban and Ramadan ─────
  RAJAB_DUA,
  {
    id: "new-moon",
    arabic: "اللَّهُمَّ أَهْلِلْهُ عَلَيْنَا بِالْيُمْنِ وَالْإِيمَانِ وَالسَّلَامَةِ وَالْإِسْلَامِ، رَبِّي وَرَبُّكَ اللَّهُ",
    transliteration: "Allahumma ahlilhu 'alayna bil-yumni wal-imani was-salamati wal-islam, rabbi wa rabbukallah.",
    translation: "O Allah, let this crescent rise over us with blessing, faith, safety and Islam. My Lord and your Lord is Allah.",
    translations: {
      bn: "হে আল্লাহ, এই চাঁদকে আমাদের উপর বরকত, ঈমান, নিরাপত্তা ও ইসলামের সাথে উদিত করুন। (হে চাঁদ!) আমার রব ও তোমার রব আল্লাহ।",
      ur: "اے اللہ، اس چاند کو ہم پر برکت، ایمان، سلامتی اور اسلام کے ساتھ طلوع فرما۔ میرا اور تیرا رب اللہ ہے۔",
      ar: "اللهم أهلله علينا باليمن والإيمان والسلامة والإسلام ربي وربك الله.",
    },
    note: note("When you see the new moon", "নতুন চাঁদ দেখলে", "نیا چاند دیکھ کر", "عند رؤية الهلال", "Hilali görünce", "Apabila melihat anak bulan", "Saat melihat hilal"),
    source: "At-Tirmidhi 3451 — hasan gharib",
    category: "ramadan",
  },
  {
    id: "suhoor-niyyah",
    arabic: "نَوَيْتُ أَنْ أَصُومَ غَدًا مِنْ شَهْرِ رَمَضَانَ الْمُبَارَكِ فَرْضًا لَكَ يَا اللَّهُ، فَتَقَبَّلْ مِنِّي إِنَّكَ أَنْتَ السَّمِيعُ الْعَلِيمُ",
    transliteration: "Nawaitu an asuma ghadan min shahri Ramadanal-mubaraki fardan laka ya Allah, fataqabbal minni innaka antas-Sami'ul-'Alim.",
    translation: "I intend to fast tomorrow in the blessed month of Ramadan, as an obligation to You, O Allah. Accept it from me; You are the All-Hearing, the All-Knowing.",
    translations: {
      bn: "হে আল্লাহ, আমি আগামীকাল পবিত্র রমজান মাসে আপনার ফরজ রোজা রাখার নিয়ত করলাম; আমার পক্ষ থেকে কবুল করুন। নিশ্চয়ই আপনি সব শোনেন, সব জানেন।",
      ur: "اے اللہ، میں نے کل رمضان المبارک کا فرض روزہ رکھنے کی نیت کی، اسے مجھ سے قبول فرما۔ بے شک تو سننے والا، جاننے والا ہے۔",
      ar: "نويت أن أصوم غدا من شهر رمضان المبارك فرضا لك يا الله، فتقبل مني إنك أنت السميع العليم.",
    },
    note: note(
      "The intention for the coming day's fast, at night or at suhoor. These words are not from a hadith; the intention in the heart is enough.",
      "রাতে বা সাহরির সময় আসন্ন দিনের রোজার নিয়ত। এটি হাদিসের শব্দ নয়; মনে নিয়ত করাই যথেষ্ট।",
      "رات کو یا سحری کے وقت آنے والے دن کے روزے کی نیت۔ یہ الفاظ حدیث کے نہیں؛ دل کی نیت کافی ہے۔",
      "نية صوم اليوم القادم، ليلًا أو وقت السحور. ليست هذه الألفاظ من الحديث، وتكفي نية القلب.",
      "Gece ya da sahurda, gelen günün orucu için niyet. Bu sözler hadisten değildir; kalben niyet yeterlidir.",
      "Niat puasa hari yang akan datang, pada malam atau ketika sahur. Lafaz ini bukan daripada hadis; niat di hati sudah memadai.",
      "Niat puasa untuk hari yang akan datang, pada malam hari atau saat sahur. Lafal ini bukan dari hadis; niat dalam hati sudah cukup.",
    ),
    source: "Common wording — not from a hadith",
    category: "ramadan",
  },
  {
    id: "iftar-thirst-gone",
    arabic: "ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ",
    transliteration: "Dhahabaz-zama'u wabtallatil-'uruqu, wa thabatal-ajru in sha' Allah.",
    translation: "The thirst has gone, the veins are moistened, and the reward is certain, if Allah wills.",
    translations: {
      bn: "পিপাসা দূর হলো, শিরা-উপশিরা সিক্ত হলো এবং ইনশাআল্লাহ সওয়াব নিশ্চিত হলো।",
      ur: "پیاس بجھ گئی، رگیں تر ہو گئیں، اور ان شاء اللہ اجر ثابت ہو گیا۔",
      ar: "ذهب الظمأ وابتلت العروق وثبت الأجر إن شاء الله.",
    },
    note: note("After breaking the fast", "ইফতার করার পর", "افطار کے بعد", "بعد الإفطار", "İftar ettikten sonra", "Selepas berbuka", "Setelah berbuka"),
    source: "Abu Dawud 2357 — hasan",
    category: "ramadan",
  },
  {
    id: "iftar-for-you",
    arabic: "اللَّهُمَّ لَكَ صُمْتُ وَعَلَىٰ رِزْقِكَ أَفْطَرْتُ",
    transliteration: "Allahumma laka sumtu wa 'ala rizqika aftartu.",
    translation: "O Allah, for You I have fasted, and with Your provision I break my fast.",
    translations: {
      bn: "হে আল্লাহ, আপনার জন্যই রোজা রেখেছি এবং আপনার দেওয়া রিজিক দিয়েই ইফতার করছি।",
      ur: "اے اللہ، میں نے تیرے ہی لیے روزہ رکھا اور تیرے ہی رزق سے افطار کیا۔",
      ar: "اللهم لك صمت وعلى رزقك أفطرت.",
    },
    note: note(
      "At iftar. The chain of this narration is weak.",
      "ইফতারের সময়। বর্ণনাটির সনদ দুর্বল।",
      "افطار کے وقت۔ اس روایت کی سند کمزور ہے۔",
      "عند الإفطار. إسناد هذه الرواية ضعيف.",
      "İftar vaktinde. Rivayetin senedi zayıftır.",
      "Ketika berbuka. Sanad riwayat ini lemah.",
      "Saat berbuka. Sanad riwayat ini lemah.",
    ),
    source: "Abu Dawud 2358 — weak",
    category: "ramadan",
  },
  {
    id: "iftar-for-host",
    arabic: "أَفْطَرَ عِنْدَكُمُ الصَّائِمُونَ، وَأَكَلَ طَعَامَكُمُ الْأَبْرَارُ، وَصَلَّتْ عَلَيْكُمُ الْمَلَائِكَةُ",
    transliteration: "Aftara 'indakumus-sa'imun, wa akala ta'amakumul-abrar, wa sallat 'alaykumul-mala'ikah.",
    translation: "May those who fast break their fast with you, may the righteous eat your food, and may the angels pray for you.",
    translations: {
      bn: "রোজাদাররা আপনাদের এখানে ইফতার করুন, নেককাররা আপনাদের খাবার খান এবং ফেরেশতারা আপনাদের জন্য রহমতের দু'আ করুন।",
      ur: "روزہ دار تمہارے ہاں افطار کریں، نیک لوگ تمہارا کھانا کھائیں، اور فرشتے تمہارے لیے رحمت کی دعا کریں۔",
      ar: "أفطر عندكم الصائمون وأكل طعامكم الأبرار وصلت عليكم الملائكة.",
    },
    note: note("For the one who feeds you", "যিনি খাওয়ালেন বা ইফতার করালেন, তাঁর জন্য", "کھانا کھلانے والے کے لیے", "لمن أطعمك", "Seni doyuran kişi için", "Untuk orang yang menjamu", "Untuk orang yang menjamu"),
    source: "Abu Dawud 3854 — sahih",
    category: "ramadan",
  },
  {
    id: "laylatul-qadr",
    arabic: "اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي",
    transliteration: "Allahumma innaka 'afuwwun tuhibbul-'afwa fa'fu 'anni.",
    translation: "O Allah, You are Pardoning and You love to pardon, so pardon me.",
    translations: {
      bn: "হে আল্লাহ, আপনি ক্ষমাশীল, ক্ষমা করতে ভালোবাসেন; তাই আমাকে ক্ষমা করুন।",
      ur: "اے اللہ، تو معاف کرنے والا ہے، معافی کو پسند کرتا ہے، پس مجھے معاف فرما۔",
      ar: "اللهم إنك عفو تحب العفو فاعف عني.",
    },
    note: note("On Laylatul Qadr", "লাইলাতুল কদরে", "شبِ قدر میں", "في ليلة القدر", "Kadir gecesinde", "Pada malam Lailatulqadar", "Pada malam Lailatul Qadar"),
    source: "Ibn Majah 3850, At-Tirmidhi 3513 — sahih",
    category: "ramadan",
  },

  // ── Around the prayer ─────
  {
    id: "after-wudu",
    arabic: "أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ",
    transliteration: "Ashhadu an la ilaha illallahu wahdahu la sharika lah, wa ashhadu anna Muhammadan 'abduhu wa rasuluh.",
    translation: "I bear witness that there is no god but Allah, alone, without partner, and that Muhammad is His servant and Messenger.",
    translations: {
      bn: "আমি সাক্ষ্য দিচ্ছি, আল্লাহ ছাড়া কোনো ইলাহ নেই, তিনি একক, তাঁর কোনো শরিক নেই; আর মুহাম্মাদ ﷺ তাঁর বান্দা ও রাসূল।",
      ur: "میں گواہی دیتا ہوں کہ اللہ کے سوا کوئی معبود نہیں، وہ اکیلا ہے، اس کا کوئی شریک نہیں، اور محمد ﷺ اس کے بندے اور رسول ہیں۔",
      ar: "أشهد أن لا إله إلا الله وحده لا شريك له وأشهد أن محمدا عبده ورسوله.",
    },
    note: note("After wudu", "ওযুর পরে", "وضو کے بعد", "بعد الوضوء", "Abdestten sonra", "Selepas berwuduk", "Setelah berwudu"),
    source: "Muslim 234",
    category: "prayer",
  },
  {
    id: "between-sajdahs",
    arabic: "رَبِّ اغْفِرْ لِي، رَبِّ اغْفِرْ لِي",
    transliteration: "Rabbighfir li, rabbighfir li.",
    translation: "My Lord, forgive me. My Lord, forgive me.",
    translations: {
      bn: "হে আমার রব, আমাকে ক্ষমা করুন। হে আমার রব, আমাকে ক্ষমা করুন।",
      ur: "اے میرے رب، مجھے بخش دے۔ اے میرے رب، مجھے بخش دے۔",
      ar: "رب اغفر لي رب اغفر لي.",
    },
    note: note("Between the two prostrations", "দুই সিজদার মাঝখানে", "دو سجدوں کے درمیان", "بين السجدتين", "İki secde arasında", "Antara dua sujud", "Di antara dua sujud"),
    source: "Abu Dawud 874 — sahih",
    category: "prayer",
  },
  {
    id: "after-salah-peace",
    arabic: "اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ ذَا الْجَلَالِ وَالْإِكْرَامِ",
    transliteration: "Allahumma antas-salamu wa minkas-salam, tabarakta dhal-jalali wal-ikram.",
    translation: "O Allah, You are Peace and from You comes peace. Blessed are You, Owner of majesty and honour.",
    translations: {
      bn: "হে আল্লাহ, আপনিই শান্তি, আপনার থেকেই শান্তি আসে। হে মহিমা ও সম্মানের অধিকারী, আপনি বরকতময়।",
      ur: "اے اللہ، تو سلامتی والا ہے اور تجھی سے سلامتی ہے۔ اے بزرگی اور عزت والے، تو بابرکت ہے۔",
      ar: "اللهم أنت السلام ومنك السلام تباركت ذا الجلال والإكرام.",
    },
    note: note(
      "After the salah, having said Astaghfirullah three times",
      "নামাযের সালাম ফিরিয়ে তিনবার আস্তাগফিরুল্লাহ বলার পর",
      "نماز کے بعد تین بار استغفر اللہ کہہ کر",
      "بعد الصلاة، بعد الاستغفار ثلاثًا",
      "Namazdan sonra, üç kez Estağfirullah dedikten sonra",
      "Selepas solat, sesudah beristighfar tiga kali",
      "Setelah salat, sesudah beristighfar tiga kali",
    ),
    source: "Muslim 591",
    category: "prayer",
  },
  {
    id: "after-salah-help",
    arabic: "اللَّهُمَّ أَعِنِّي عَلَىٰ ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ",
    transliteration: "Allahumma a'inni 'ala dhikrika wa shukrika wa husni 'ibadatik.",
    translation: "O Allah, help me to remember You, to thank You, and to worship You well.",
    translations: {
      bn: "হে আল্লাহ, আপনার যিকির, আপনার শোকর ও সুন্দরভাবে আপনার ইবাদত করতে আমাকে সাহায্য করুন।",
      ur: "اے اللہ، اپنا ذکر، اپنا شکر اور اچھی طرح اپنی عبادت کرنے میں میری مدد فرما۔",
      ar: "اللهم أعني على ذكرك وشكرك وحسن عبادتك.",
    },
    note: note("At the end of every salah", "প্রত্যেক নামাযের শেষে", "ہر نماز کے آخر میں", "دبر كل صلاة", "Her namazın sonunda", "Di hujung setiap solat", "Di akhir setiap salat"),
    source: "Abu Dawud 1522 — sahih",
    category: "prayer",
  },
  {
    id: "janazah",
    arabic: "اللَّهُمَّ اغْفِرْ لِحَيِّنَا وَمَيِّتِنَا، وَصَغِيرِنَا وَكَبِيرِنَا، وَذَكَرِنَا وَأُنْثَانَا، وَشَاهِدِنَا وَغَائِبِنَا. اللَّهُمَّ مَنْ أَحْيَيْتَهُ مِنَّا فَأَحْيِهِ عَلَى الْإِيمَانِ، وَمَنْ تَوَفَّيْتَهُ مِنَّا فَتَوَفَّهُ عَلَى الْإِسْلَامِ. اللَّهُمَّ لَا تَحْرِمْنَا أَجْرَهُ وَلَا تُضِلَّنَا بَعْدَهُ",
    transliteration: "Allahummaghfir lihayyina wa mayyitina, wa saghirina wa kabirina, wa dhakarina wa unthana, wa shahidina wa gha'ibina. Allahumma man ahyaytahu minna fa ahyihi 'alal-iman, wa man tawaffaytahu minna fa tawaffahu 'alal-islam. Allahumma la tahrimna ajrahu wa la tudillana ba'dah.",
    translation: "O Allah, forgive our living and our dead, our young and our old, our males and our females, those present and those absent. O Allah, whomever of us You keep alive, keep him alive upon faith, and whomever of us You take, take him upon Islam. O Allah, do not deprive us of his reward, and do not let us go astray after him.",
    translations: {
      bn: "হে আল্লাহ, আমাদের জীবিত ও মৃত, ছোট ও বড়, পুরুষ ও নারী, উপস্থিত ও অনুপস্থিত সবাইকে ক্ষমা করুন। হে আল্লাহ, আমাদের মধ্যে যাকে বাঁচিয়ে রাখবেন তাকে ঈমানের উপর রাখুন, আর যাকে মৃত্যু দেবেন তাকে ইসলামের উপর মৃত্যু দিন। হে আল্লাহ, আমাদের তার সওয়াব থেকে বঞ্চিত করবেন না এবং তার পরে পথভ্রষ্ট করবেন না।",
      ur: "اے اللہ، ہمارے زندہ اور مردہ، چھوٹے اور بڑے، مرد اور عورت، حاضر اور غائب سب کو بخش دے۔ اے اللہ، ہم میں سے جسے زندہ رکھے ایمان پر زندہ رکھ، اور جسے موت دے اسلام پر موت دے۔ اے اللہ، ہمیں اس کے اجر سے محروم نہ کر اور اس کے بعد گمراہ نہ کر۔",
      ar: "اللهم اغفر لحينا وميتنا، وصغيرنا وكبيرنا، وذكرنا وأنثانا، وشاهدنا وغائبنا. اللهم من أحييته منا فأحيه على الإيمان، ومن توفيته منا فتوفه على الإسلام. اللهم لا تحرمنا أجره ولا تضلنا بعده.",
    },
    note: note("In the funeral prayer, after the third takbir", "জানাযার নামাযে তৃতীয় তাকবিরের পর", "نمازِ جنازہ میں تیسری تکبیر کے بعد", "في صلاة الجنازة بعد التكبيرة الثالثة", "Cenaze namazında üçüncü tekbirden sonra", "Dalam solat jenazah selepas takbir ketiga", "Dalam salat jenazah setelah takbir ketiga"),
    source: "Abu Dawud 3201 — sahih",
    category: "prayer",
  },
  {
    id: "visiting-graves",
    arabic: "السَّلَامُ عَلَيْكُمْ أَهْلَ الدِّيَارِ مِنَ الْمُؤْمِنِينَ وَالْمُسْلِمِينَ، وَإِنَّا إِنْ شَاءَ اللَّهُ لَلَاحِقُونَ، أَسْأَلُ اللَّهَ لَنَا وَلَكُمُ الْعَافِيَةَ",
    transliteration: "As-salamu 'alaykum ahlad-diyari minal-mu'minina wal-muslimin, wa inna in sha' Allahu lalahiqun, as'alullaha lana wa lakumul-'afiyah.",
    translation: "Peace be upon you, people of these dwellings, believers and Muslims. We will, if Allah wills, join you. I ask Allah for well-being for us and for you.",
    translations: {
      bn: "হে কবরবাসী মুমিন ও মুসলিমগণ, আপনাদের উপর শান্তি বর্ষিত হোক। ইনশাআল্লাহ আমরাও আপনাদের সাথে মিলিত হব। আমি আল্লাহর কাছে আমাদের ও আপনাদের জন্য নিরাপত্তা চাই।",
      ur: "اے اس بستی کے مومنو اور مسلمانو، تم پر سلام ہو۔ ان شاء اللہ ہم بھی تم سے ملنے والے ہیں۔ میں اللہ سے اپنے اور تمہارے لیے عافیت مانگتا ہوں۔",
      ar: "السلام عليكم أهل الديار من المؤمنين والمسلمين وإنا إن شاء الله للاحقون أسأل الله لنا ولكم العافية.",
    },
    note: note("When visiting graves", "কবর যিয়ারতের সময়", "قبروں کی زیارت کے وقت", "عند زيارة القبور", "Kabir ziyaretinde", "Ketika menziarahi kubur", "Saat ziarah kubur"),
    source: "Muslim 975",
    category: "general",
  },
];
