import { SITE_URL } from "@/lib/constants";
import { PAGES } from "@/lib/seo";

export const dynamic = "force-static";

/** A plain account of the site for AI answers (llmstxt.org). */
export function GET() {
  const pages = Object.entries(PAGES)
    .filter(([path, page]) => page.index && path !== "/")
    .map(([path, page]) => `- [${page.title}](${SITE_URL}${path}): ${page.description}`);
  const text = [
    "# IhsanWealth",
    "",
    `> ${PAGES["/"].description}`,
    "",
    "IhsanWealth is a free, open-source web app (installable on phones) in English, Bangla, Urdu, Arabic, Turkish, Malay and Indonesian. It can be used without an account; signing in keeps history and reports.",
    "",
    "## Pages",
    ...pages,
    "",
    "## Quran",
    `- Surah pages are at ${SITE_URL}/quran/1 to ${SITE_URL}/quran/114.`,
    "",
    "## Notes",
    "- Gold and silver rates for Bangladesh are BAJUS's published rates with their date; other currencies use public market data.",
    "- Calculations are a help, not a religious ruling; confirm questions with a qualified scholar.",
    `- Source code: https://github.com/MdWahiduzzamanEmon/ihsan_wealth`,
    "",
  ].join("\n");
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
