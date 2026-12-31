import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";
import { PAGES } from "@/lib/seo";
import { SURAHS } from "@/lib/surah-names";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = Object.entries(PAGES)
    .filter(([, page]) => page.index)
    .map(([path]) => ({ url: `${SITE_URL}${path === "/" ? "" : path}`, priority: path === "/" ? 1 : 0.7 }));
  const surahs = SURAHS.map((_, i) => ({ url: `${SITE_URL}/quran/${i + 1}`, priority: 0.6 }));
  return [...pages, ...surahs];
}
