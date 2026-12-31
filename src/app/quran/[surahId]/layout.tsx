import type { Metadata } from "next";
import { metadataFor } from "@/lib/seo";
import { SURAHS } from "@/lib/surah-names";

export function generateStaticParams() {
  return SURAHS.map((_, i) => ({ surahId: String(i + 1) }));
}

export async function generateMetadata({ params }: { params: Promise<{ surahId: string }> }): Promise<Metadata> {
  const { surahId } = await params;
  const surah = SURAHS[Number(surahId) - 1];
  if (!surah) return { robots: { index: false, follow: true } };
  const [name, meaning, verses] = surah;
  return metadataFor(
    `/quran/${Number(surahId)}`,
    `Surah ${name} (${surahId}) — ${meaning}`,
    `Read and listen to Surah ${name}, surah ${surahId} of the Quran: ${verses} verses in Arabic with translation and tafsir.`
  );
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
