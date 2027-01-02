import type { Metadata } from "next";
import { SITE_URL } from "@/lib/constants";

/**
 * Every page's title and description, in one place: page metadata, the sitemap and llms.txt are
 * built from it. Titles carry the English and the Bangla name, as both are searched for.
 */
export const PAGES = {
  "/": { title: "IhsanWealth — Zakat Calculator, Quran & Prayer Times | যাকাত ক্যালকুলেটর", description: "Free Islamic companion: zakat calculator with today's gold and silver nisab, Quran, prayer times, qibla, duas, Hijri calendar and worship trackers. যাকাত, নামাজের সময় ও কুরআন এক জায়গায়।", index: true },
  "/daily-report": { title: "Daily Report — দৈনিক আমল রিপোর্ট", description: "Fill in each day's prayers, Quran and hadith study, good deeds and self-review, see the month on one sheet and download it as PDF. প্রতিদিনের আমল লিখুন, মাসের রিপোর্ট PDF করুন।", index: true },
  "/calculator": { title: "Zakat Calculator — যাকাত ক্যালকুলেটর", description: "Work out your zakat step by step against today's gold or silver nisab, with BAJUS rates for Bangladesh. Free and no sign-up needed. সহজে যাকাতের হিসাব করুন।", index: true },
  "/prayer-times": { title: "Prayer Times — নামাজের সময়সূচি", description: "Fajr, sunrise, Dhuhr, Asr, Maghrib and Isha for where you are, with a choice of calculation method. আজকের নামাজের সময়।", index: true },
  "/prayer-times/timetable": { title: "Prayer Timetable and Ramadan Calendar — নামাজ ও সাহরি-ইফতারের সময়সূচি", description: "Print a month of prayer times, or the whole of Ramadan with suhoor and iftar, for where you are. মাসের নামাজের সময় ও রমজানের সাহরি-ইফতারের সূচি প্রিন্ট করুন।", index: true },
  "/qibla": { title: "Qibla Finder — কিবলার দিক", description: "Find the direction of the Kaaba from your location, with a compass on your phone and the distance to Makkah. কিবলা কোন দিকে দেখুন।", index: true },
  "/quran": { title: "Al-Quran with Translation and Recitation — কুরআন শরীফ", description: "Read all 114 surahs in Arabic with translation and tafsir, and listen to the recitation verse by verse. বাংলা অনুবাদসহ কুরআন পড়ুন ও শুনুন।", index: true },
  "/duas": { title: "Daily Duas with Meaning — প্রতিদিনের দোয়া", description: "Duas for daily life in Arabic with transliteration and meaning, grouped by occasion. অর্থ ও উচ্চারণসহ দোয়া।", index: true },
  "/hadith": { title: "Hadith Collection — হাদিস", description: "Read hadith by topic with their sources, and keep the ones you want to return to. বিষয় অনুযায়ী হাদিস পড়ুন।", index: true },
  "/99-names": { title: "99 Names of Allah with Audio — আল্লাহর ৯৯ নাম", description: "Asma ul Husna in Arabic with meaning and recitation: hear each name or all of them in order, repeated for memorising. অর্থ ও অডিওসহ আল্লাহর ৯৯ নাম।", index: true },
  "/how-to-pray": { title: "How to Pray Salah Step by Step — নামাজ পড়ার নিয়ম", description: "A step-by-step guide to each prayer: rakats, intentions and what is recited. ধাপে ধাপে নামাজ শিখুন।", index: true },
  "/salat-tracker": { title: "Salat Tracker — নামাজের হিসাব", description: "Mark your five daily prayers, keep your streak, see missed prayers to make up and your monthly report. প্রতিদিনের নামাজ টিক দিন।", index: true },
  "/tasbih": { title: "Online Tasbih Counter — তাসবিহ", description: "A digital tasbih for SubhanAllah, Alhamdulillah, Allahu Akbar and your own dhikr, with targets and history. অনলাইন তাসবিহ গণনা।", index: true },
  "/sadaqah": { title: "Sadaqah Tracker — সদকার হিসাব", description: "Keep a private record of your charity by category and see it month by month. আপনার দান-সদকার হিসাব রাখুন।", index: true },
  "/calendar": { title: "Hijri Calendar and Date Converter — হিজরি ক্যালেন্ডার", description: "Today's Hijri date, a monthly Islamic calendar, upcoming occasions and a Gregorian-Hijri converter. আজকের আরবি তারিখ।", index: true },
  "/eid": { title: "Eid Cards, Messages and Eidi — ঈদ শুভেচ্ছা", description: "Make and share an Eid card or message and keep count of your Eidi. ঈদ কার্ড ও শুভেচ্ছা বার্তা বানান।", index: true },
  "/assistant": { title: "IhsanAI Islamic Assistant — ইসলামিক সহায়ক", description: "Ask about zakat, prayer and your own records. An AI assistant: check religious rulings with a scholar.", index: true },
  "/guide": { title: "How to Use IhsanWealth — ব্যবহার নির্দেশিকা", description: "What each part of IhsanWealth does, how to use it and how to install it on your phone.", index: true },
  "/site-map": { title: "Site Map", description: "Every page of IhsanWealth.", index: true },
  "/privacy": { title: "Privacy Policy", description: "What IhsanWealth stores, why, and who can see it.", index: true },
  "/usage-rights": { title: "Usage Rights", description: "The terms on which IhsanWealth and its content may be used.", index: true },
  // Personal or sign-in pages: nothing to find them by.
  "/auth/login": { title: "Sign In", description: "Sign in to IhsanWealth.", index: false },
  "/auth/register": { title: "Create Account", description: "Create an IhsanWealth account.", index: false },
  "/profile": { title: "My Report", description: "Your own worship and zakat report.", index: false },
  "/history": { title: "Zakat History", description: "Your saved zakat calculations.", index: false },
} satisfies Record<string, { title: string; description: string; index: boolean }>;

export type PagePath = keyof typeof PAGES;

export function metadataFor(path: string, title: string, description: string, index = true): Metadata {
  const url = `${SITE_URL}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", siteName: "IhsanWealth", url, title, description, images: [{ url: "/opengraph-image", width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image"] },
    ...(index ? {} : { robots: { index: false, follow: true } }),
  };
}

export function pageMetadata(path: PagePath): Metadata {
  const page = PAGES[path];
  return metadataFor(path, page.title, page.description, page.index);
}

/** A page's heading for screen readers. The titles are "English — বাংলা"; a Bangla reader hears only the Bangla. */
export const pageHeading = (route: keyof typeof PAGES, lang: string) => {
  const [english, bangla] = PAGES[route].title.split(" — ");
  return lang === "bn" && bangla ? bangla : english;
};
