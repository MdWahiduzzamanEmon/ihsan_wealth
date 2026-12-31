import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Amiri, Hind_Siliguri } from "next/font/google";
import { HtmlLang } from "@/components/layout/html-lang";
import { AuthProvider } from "@/components/providers/auth-provider";
import { ServiceWorkerRegister } from "@/components/providers/sw-register";
import { ChatFloatingWidget } from "@/components/chat/chat-floating-widget";
import { QuranPlayerProvider } from "@/components/quran/quran-player-provider";
import { FloatingIslamicDecor } from "@/components/ui/floating-islamic-decor";
import "./globals.css";
import { SITE_URL } from "@/lib/constants";
import { PAGES } from "@/lib/seo";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Geist has no Bangla letters; this carries them.
const bangla = Hind_Siliguri({
  variable: "--font-bangla",
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700"],
  preload: false,
});

const amiri = Amiri({
  variable: "--font-amiri",
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
});

export const viewport: Viewport = {
  themeColor: "#065f46",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

const BASE_URL = SITE_URL;

const STRUCTURED_DATA = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "IhsanWealth",
  url: SITE_URL,
  description: PAGES["/"].description,
  applicationCategory: "LifestyleApplication",
  operatingSystem: "Any",
  offers: { "@type": "Offer", price: 0, priceCurrency: "BDT" },
  inLanguage: ["bn", "en", "ar", "ur", "tr", "ms", "id"],
});

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: PAGES["/"].title,
    template: "%s | IhsanWealth",
  },
  description: PAGES["/"].description,
  keywords: [
    "Zakat calculator",
    "Islamic finance",
    "Quran online",
    "Tafhimul Quran",
    "tafsir",
    "prayer times",
    "Qibla finder",
    "dua",
    "Hijri calendar",
    "Sadaqah tracker",
    "gold price",
    "silver price",
    "Nisab",
    "Islamic app",
    "Muslim tools",
    "IhsanWealth",
  ],
  authors: [{ name: "Md Wahiduzzaman Emon", url: "https://github.com/MdWahiduzzamanEmon" }],
  creator: "Md Wahiduzzaman Emon",
  manifest: "/manifest.json",
  icons: {
    icon: "/favicon.svg",
    apple: "/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "IhsanWealth",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: BASE_URL,
    siteName: "IhsanWealth",
    title: "IhsanWealth — Zakat Calculator, Quran, Prayer Times & Islamic Tools",
    description:
      "Your complete Islamic companion — Zakat calculator, Holy Quran with tafsir, prayer times, Qibla finder, duas, Hijri calendar, and Sadaqah tracker. Free & open source.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "IhsanWealth — Your Complete Islamic Companion",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "IhsanWealth — Zakat Calculator, Quran & Islamic Tools",
    description:
      "Free Islamic companion app: Zakat calculator, Quran with tafsir, prayer times, Qibla, duas, Hijri calendar & more.",
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    // "./" is each page's own address, not the home page's.
    canonical: "./",
  },
  category: "Islamic Finance & Worship",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // The font variables sit on <html>, where the font is chosen.
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${amiri.variable} ${bangla.variable}`}>
      <head>
        <link rel="preconnect" href="https://api.quran.com" />
      </head>
      <body className="antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: STRUCTURED_DATA }} />
        <AuthProvider>
          <HtmlLang />
          <FloatingIslamicDecor />
          <QuranPlayerProvider>
            {children}
            <ChatFloatingWidget />
          </QuranPlayerProvider>
        </AuthProvider>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
