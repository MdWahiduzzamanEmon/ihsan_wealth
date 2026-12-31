import Link from "next/link";
import { Home, BookOpenText } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gradient-to-b from-emerald-50 via-white to-amber-50 px-4 text-center">
      <p className="font-arabic text-3xl text-emerald-700" dir="rtl" lang="ar">اِهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ</p>
      <p className="text-sm font-semibold text-emerald-700">404</p>
      <h1 className="text-3xl font-bold text-emerald-900">This page is not here</h1>
      <p className="max-w-md text-gray-600">
        The address may have changed, or the link has a typing mistake.
        <span lang="bn" className="block">ঠিকানাটা বদলে গেছে, অথবা লিংকে ভুল আছে।</span>
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-700 px-5 font-semibold text-white hover:bg-emerald-800">
          <Home className="h-4 w-4" aria-hidden /> Home
        </Link>
        <Link href="/quran" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-emerald-300 bg-white px-5 font-semibold text-emerald-800 hover:bg-emerald-50">
          <BookOpenText className="h-4 w-4" aria-hidden /> Quran
        </Link>
      </div>
    </main>
  );
}
