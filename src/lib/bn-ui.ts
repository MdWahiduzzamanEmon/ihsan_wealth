/** Screen words for a Bangla reader, keyed by the English they stand in for. Other languages keep the English. */
const BN: Record<string, string> = {
  // Shared
  "Loading": "লোড হচ্ছে", "Fetching...": "আনা হচ্ছে...", "just now": "এইমাত্র", "{n}m ago": "{n} মিনিট আগে", "{n}h ago": "{n} ঘণ্টা আগে",
  "Menu": "মেনু", "Pages": "পাতা", "Previous page": "আগের পাতা", "Next page": "পরের পাতা", "Close": "বন্ধ করুন", "Delete": "মুছুন", "Edit": "বদলান",
  "Retry": "আবার চেষ্টা করুন", "Print": "প্রিন্ট", "Login": "লগইন", "Clear": "মুছুন", "Selected": "বাছাই করা", "Estimated": "আনুমানিক", "LIVE": "লাইভ",
  "Loading prices": "দাম আনা হচ্ছে", "Loading your data...": "আপনার তথ্য আনা হচ্ছে...", "Scroll left": "বাঁয়ে সরান", "Scroll right": "ডানে সরান",
  "Scroll to top": "উপরে যান", "Open IhsanAI Chat": "ইহসান AI চ্যাট খুলুন", "Powered by IhsanWealth": "IhsanWealth-এর সহায়তায়",
  "Support this app": "অ্যাপটিকে সহযোগিতা করুন", "Built with care by": "যত্নের সাথে বানিয়েছেন", "Bismillah": "বিসমিল্লাহ",
  "Quran": "কুরআন", "Al-Quran": "কুরআন", "Hadith": "হাদিস", "Dua": "দু'আ", "Companion": "সঙ্গী",
  "Pointing at Qibla": "কিবলার দিকে আছেন", "Masjid al-Haram": "মসজিদুল হারাম",
  "This page is not here": "এই পাতাটি নেই", "The address may have changed, or the link has a typing mistake.": "ঠিকানা বদলে থাকতে পারে, বা লিংকে বানান ভুল আছে।",
  "In the name of Allah, the Most Gracious, the Most Merciful": "পরম করুণাময় অতি দয়ালু আল্লাহর নামে",
  "May Allah accept from us and from you": "আল্লাহ আমাদের ও আপনাদের আমল কবুল করুন",
  "Verily, in the remembrance of Allah do hearts find rest.": "জেনে রাখো, আল্লাহর স্মরণেই অন্তর প্রশান্ত হয়।",

  // Hadith narrators
  "Abdullah ibn Amr (RA)": "আবদুল্লাহ ইবনে আমর (রা.)", "Abu Dharr & Muadh ibn Jabal (RA)": "আবু যর ও মুআয ইবনে জাবাল (রা.)",
  "Abu Dharr (RA)": "আবু যর (রা.)", "Abu Hurairah (RA)": "আবু হুরায়রা (রা.)", "Abu Malik al-Ashari (RA)": "আবু মালিক আশআরী (রা.)",
  "Anas ibn Malik (RA)": "আনাস ইবনে মালিক (রা.)", "Jabir ibn Abdullah (RA)": "জাবির ইবনে আবদুল্লাহ (রা.)",
  "Umar ibn al-Khattab (RA)": "উমর ইবনুল খাত্তাব (রা.)", "Uthman ibn Affan (RA)": "উসমান ইবনে আফফান (রা.)",

  // Zakat calculator
  "Rain-fed / Natural": "বৃষ্টি বা প্রাকৃতিক সেচ", "Artificially Irrigated": "কৃত্রিম সেচ", "Mixed": "মিশ্র",
  "Watered by rain, rivers, or springs": "বৃষ্টি, নদী বা ঝরনার পানিতে", "Watered by wells, pumps, or canals": "কূপ, পাম্প বা খালের পানিতে", "Combination of natural and artificial": "প্রাকৃতিক ও কৃত্রিম দুইভাবেই",
  "Most common in South Asia, Turkey": "দক্ষিণ এশিয়া ও তুরস্কে বেশি প্রচলিত", "Southeast Asia, East Africa": "দক্ষিণ-পূর্ব এশিয়া ও পূর্ব আফ্রিকা", "North/West Africa": "উত্তর ও পশ্চিম আফ্রিকা", "Saudi Arabia, Gulf states": "সৌদি আরব ও উপসাগরীয় দেশ",
  "The Prophet (PBUH) said": "রাসূলুল্লাহ ﷺ বলেছেন",
  "On that which is irrigated by rain, springs or underground water, one-tenth; and on that which is irrigated by irrigation, one-twentieth": "যে জমি বৃষ্টি, ঝরনা বা মাটির নিচের পানিতে সিক্ত হয় তাতে দশ ভাগের এক ভাগ; আর যাতে সেচ দিতে হয় তাতে বিশ ভাগের এক ভাগ",
  "Ibn Umar (RA) reported": "ইবনে উমর (রা.) বর্ণনা করেন",
  "The Messenger of Allah (PBUH) made Zakat al-Fitr obligatory - one Sa' of dates or one Sa' of barley - on every Muslim, free or slave, male or female, young or old, and he commanded that it be given before people go out to the [Eid] prayer.": "রাসূলুল্লাহ ﷺ যাকাতুল ফিতর ফরজ করেছেন, এক সা' খেজুর বা এক সা' যব, প্রত্যেক মুসলিমের উপর — স্বাধীন বা দাস, নারী বা পুরুষ, ছোট বা বড়। আর মানুষ ঈদের নামাজে বের হওয়ার আগেই তা আদায় করতে আদেশ করেছেন।",
  "Cash on Hand": "হাতে নগদ টাকা", "Gold Nisab": "সোনার নিসাব", "Silver Nisab": "রূপার নিসাব", "Price unavailable": "দাম পাওয়া যায়নি",
  "Hanafi": "হানাফী", "Shafi'i": "শাফেয়ী", "Maliki": "মালিকী", "Hanbali": "হাম্বলী", "person": "জন", "people": "জন",
  "Quranic Basis": "কুরআনের দলিল",
  "And give its due [Zakat] on the day of its harvest": "ফসল তোলার দিনে তার হক আদায় করো",
  "Al-Fuqara (The Poor)": "ফকির (গরিব)", "Al-Masakin (The Needy)": "মিসকিন (অভাবী)", "Amil (Zakat Collectors)": "আমিল (যাকাত সংগ্রহকারী)",
  "Muallaf (New Muslims)": "মুআল্লাফ (নওমুসলিম)", "Riqab (Freeing Captives)": "রিকাব (দাসমুক্তি)", "Al-Gharimin (Debtors)": "গারিমীন (ঋণগ্রস্ত)",
  "Fi Sabilillah (In Allah's Cause)": "ফী সাবীলিল্লাহ (আল্লাহর পথে)", "Ibn as-Sabil (Travelers)": "ইবনুস সাবীল (মুসাফির)",
  "The Poor": "ফকির", "The Needy": "মিসকিন", "Zakat Collectors": "যাকাত সংগ্রহকারী", "New Muslims": "নওমুসলিম", "Freeing Captives": "দাসমুক্তি",
  "Debtors": "ঋণগ্রস্ত", "In Allah's Cause": "আল্লাহর পথে", "Travelers": "মুসাফির",
  "Poor (Faqir)": "ফকির", "Needy (Miskin)": "মিসকিন", "Collector (Amil)": "যাকাত সংগ্রহকারী (আমিল)", "New Muslim": "নওমুসলিম",
  "Debt Relief": "ঋণ পরিশোধ", "Fi Sabilillah": "আল্লাহর পথে", "Traveler (Ibn Sabil)": "মুসাফির", "Other": "অন্যান্য",

  // Zakat results and certificate
  "Ushr": "উশর", "Fitr": "ফিতরা", "live prices": "বাজারদরে", "estimated": "আনুমানিক দরে",
  "Cash & Savings": "নগদ ও সঞ্চয়", "Gold": "সোনা", "Silver": "রূপা", "Investments": "বিনিয়োগ", "Business": "ব্যবসা", "Property": "সম্পত্তি", "Loans Receivable": "পাওনা ঋণ", "Deductions": "বাদ",
  "of gold nisab": "সোনার নিসাবের", "of silver nisab": "রূপার নিসাবের", "8 Categories of Zakat Recipients": "যাকাত পাওয়ার ৮টি খাত", "Zakat Calculation Report": "যাকাত হিসাব রিপোর্ট",
  "Zakah expenditures are only for the poor and for the needy and for those employed for it and for bringing hearts together and for freeing captives and for those in debt and for the cause of Allah and for the traveler...": "যাকাত তো কেবল ফকির, মিসকিন, যাকাতের কাজে নিয়োজিত কর্মী, যাদের মন জয় করা উদ্দেশ্য, দাসমুক্তি, ঋণগ্রস্ত, আল্লাহর পথে ও মুসাফিরের জন্য...",
  "Take from their wealth a charity by which you purify them and cause them increase.": "তাদের সম্পদ থেকে সদকা গ্রহণ করুন, যা দিয়ে আপনি তাদের পবিত্র ও পরিশুদ্ধ করবেন।",
  "Wealth": "সম্পদ", "Nisab Status": "নিসাবের অবস্থা", "Wealth Distribution": "সম্পদের ভাগ", "Asset Values": "সম্পদের মূল্য",
  "Detailed Breakdown": "বিস্তারিত হিসাব", "Total Assets": "মোট সম্পদ", "Total Deductions": "মোট বাদ", "Net Zakatable Wealth": "যাকাতযোগ্য সম্পদ",
  "Zakat on Wealth (2.5%)": "সম্পদের যাকাত (২.৫%)", "Agricultural Zakat (Ushr)": "ফসলের যাকাত (উশর)", "Zakat al-Fitr": "যাকাতুল ফিতর",
  "Total Zakat Due": "মোট দেয় যাকাত", "Saved to History": "ইতিহাসে রাখা হয়েছে", "Saving...": "রাখা হচ্ছে...", "Save to History": "ইতিহাসে রাখুন",
  "Clear & Start New": "মুছে নতুন করে শুরু করুন", "Zakat Certificate Preview": "যাকাত সনদ", "Exporting...": "তৈরি হচ্ছে...", "Download PNG": "ছবি নামান",
  "Date": "তারিখ", "Currency": "মুদ্রা", "Nisab Basis": "নিসাবের ভিত্তি", "Gold (87.48g)": "সোনা (৮৭.৪৮ গ্রাম)", "Silver (612.36g)": "রূপা (৬১২.৩৬ গ্রাম)",
  "Zakat is Obligatory Upon You": "আপনার উপর যাকাত ফরজ", "Below Nisab Threshold — Zakat Not Obligatory": "নিসাবের কম — যাকাত ফরজ নয়",
  "Your Zakat on Wealth (2.5%)": "আপনার সম্পদের যাকাত (২.৫%)", "Asset Breakdown": "সম্পদের হিসাব", "Category": "খাত", "Amount": "পরিমাণ", "Share": "অংশ",
  "Gold Nisab (87.48g)": "সোনার নিসাব (৮৭.৪৮ গ্রাম)", "Silver Nisab (612.36g)": "রূপার নিসাব (৬১২.৩৬ গ্রাম)", "Active Nisab": "প্রযোজ্য নিসাব",
  "gold": "সোনা", "silver": "রূপা", "Surah At-Tawbah 9:103": "সূরা তাওবাহ ৯:১০৩", "Surah At-Tawbah 9:60": "সূরা তাওবাহ ৯:৬০", "Generated by IhsanWealth": "IhsanWealth থেকে তৈরি",
  "This is a self-calculation tool. Please consult a scholar for specific rulings.": "এটি নিজে হিসাব করার একটি মাধ্যম। বিশেষ মাসআলার জন্য আলেমের পরামর্শ নিন।",

  // Salat report
  "Indeed, prayer has been decreed upon the believers a decree of specified times.": "নিশ্চয়ই নির্ধারিত সময়ে নামাজ আদায় করা মুমিনদের উপর ফরজ।",
  "Salat Progress Report": "নামাজের অগ্রগতি রিপোর্ট", "Performance Overview (Last 30 Days)": "গত ৩০ দিনের চিত্র", "Prayer Statistics": "নামাজের পরিসংখ্যান",
  "May Allah accept your prayers": "আল্লাহ আপনার নামাজ কবুল করুন", "Surah An-Nisa 4:103": "সূরা নিসা ৪:১০৩",
  "Status Breakdown": "আদায়ের অবস্থা",

  // Eid
  "Eid al-Fitr": "ঈদুল ফিতর", "Eid al-Adha": "ঈদুল আযহা", "Eid": "ঈদ",
  "Your message will appear here...": "আপনার বার্তা এখানে দেখাবে...", "Your photo": "আপনার ছবি", "Eid Mubarak": "ঈদ মোবারক",
  "Emerald & Gold": "পান্না সবুজ ও সোনালি", "Royal Blue": "রাজকীয় নীল", "Sunset Rose": "গোধূলি গোলাপি", "Midnight Purple": "গাঢ় বেগুনি",
  "Desert Sand": "মরুর বালি", "Ocean Teal": "সাগর নীল-সবুজ", "Ivory & Cream": "হাতির দাঁত ও ঘিয়ে", "Forest Green": "বন সবুজ",
  "Crimson Night": "গাঢ় লাল", "Slate Silver": "ধূসর রূপালি", "Warm Coral": "প্রবাল কমলা", "Peacock Blue": "ময়ূর নীল",
};

export const say = (english: string, lang: string) => (lang === "bn" ? BN[english] ?? english : english);
