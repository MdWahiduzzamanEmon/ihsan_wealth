"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, History, ListChecks, HandHeart, Sparkles } from "lucide-react";
import { AUTH_UI_TEXTS } from "@/lib/auth-texts";
import type { TransLang } from "@/lib/islamic-content";
import { cn } from "@/lib/utils";

const FEATURE_ICONS = [History, ListChecks, HandHeart, Sparkles];

function Brand({ className }: { className?: string }) {
  return (
    <Link href="/" dir="ltr" className={cn("flex min-h-11 items-center gap-2.5 text-lg font-bold", className)}>
      <Image src="/favicon.svg" alt="" width={36} height={36} className="rounded-lg" />
      <span>
        <span className="text-amber-500">Ihsan</span>Wealth
      </span>
    </Link>
  );
}

interface AuthShellProps {
  lang: TransLang;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

/** The frame of the sign-in and register pages: what an account keeps, beside the form. */
export function AuthShell({ lang, title, subtitle, children }: AuthShellProps) {
  const t = AUTH_UI_TEXTS[lang];
  return (
    <div dir={lang === "ar" || lang === "ur" ? "rtl" : "ltr"} className="grid min-h-screen bg-white lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-amber-300/20" />
        <div aria-hidden className="absolute -bottom-40 -left-24 h-[28rem] w-[28rem] rounded-full border border-white/10" />
        <Brand className="relative self-start" />
        <div className="relative">
          <p className="font-arabic text-3xl leading-loose text-amber-300" lang="ar">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
          <p className="mt-4 max-w-md text-3xl font-bold leading-snug">{t.headline}</p>
          <ul className="mt-8 space-y-4">
            {t.features.map((feature, i) => {
              const Icon = FEATURE_ICONS[i];
              return (
                <li key={feature} className="flex items-center gap-3 text-emerald-50">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10">
                    <Icon className="h-5 w-5 text-amber-300" aria-hidden />
                  </span>
                  {feature}
                </li>
              );
            })}
          </ul>
        </div>
        <p className="font-arabic relative self-start text-lg text-emerald-200" lang="ar">إحسان الثروة</p>
      </aside>

      <main className="flex flex-col px-4 py-4 sm:px-8">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-emerald-800 hover:underline">
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />
            {t.backHome}
          </Link>
          <Brand className="text-emerald-900 lg:hidden [&_span_span]:text-amber-700" />
        </div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-8">
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">{title}</h1>
          <p className="mt-2 text-sm text-gray-600">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
        <nav className="flex justify-center gap-6 text-xs text-gray-600">
          <Link href="/privacy" className="inline-flex min-h-8 items-center hover:underline">{t.privacy}</Link>
          <Link href="/usage-rights" className="inline-flex min-h-8 items-center hover:underline">{t.terms}</Link>
        </nav>
      </main>
    </div>
  );
}
