"use client";

import { localDigits } from "@/lib/display-time";
import { say } from "@/lib/bn-ui";
import { useLang } from "@/hooks/use-lang";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** One page of a long list. A change of `resetKey` (a search, a filter) goes back to the first. */
export function usePaged<T>(items: T[], size: number, resetKey = "") {
  const [state, setState] = useState({ key: resetKey, page: 1 });
  if (state.key !== resetKey) setState({ key: resetKey, page: 1 });
  const pages = Math.max(1, Math.ceil(items.length / size));
  const page = state.key === resetKey ? Math.min(state.page, pages) : 1;
  const go = (next: number) => setState({ key: resetKey, page: next });
  /** Every item is drawn and the others hidden, so search engines still find them all. */
  const onPage = (index: number) => index >= (page - 1) * size && index < page * size;
  return { page, pages, go, onPage };
}

/** Numbered page buttons. `topId` is the list's own element, scrolled back to on a change. */
export function Pager({ page, pages, go, topId }: { page: number; pages: number; go: (page: number) => void; topId: string }) {
  const lang = useLang();
  if (pages < 2) return null;
  const turn = (next: number) => {
    go(next);
    document.getElementById(topId)?.scrollIntoView({ block: "start" });
  };
  const button = "flex h-11 min-w-11 items-center justify-center rounded-lg border px-2 text-sm font-medium disabled:opacity-40";
  const idle = "border-gray-300 bg-white text-gray-700 hover:border-emerald-600";
  return (
    <nav aria-label={say("Pages", lang)} className="mt-6 flex flex-wrap items-center justify-center gap-2" dir="ltr">
      <button type="button" className={cn(button, idle)} disabled={page === 1} onClick={() => turn(page - 1)} aria-label={say("Previous page", lang)}>
        <ChevronLeft className="h-4 w-4" aria-hidden />
      </button>
      {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
        <button key={n} type="button" aria-current={n === page ? "page" : undefined} onClick={() => turn(n)} className={cn(button, n === page ? "border-emerald-700 bg-emerald-700 text-white" : idle)}>
          {localDigits(n, lang)}
        </button>
      ))}
      <button type="button" className={cn(button, idle)} disabled={page === pages} onClick={() => turn(page + 1)} aria-label={say("Next page", lang)}>
        <ChevronRight className="h-4 w-4" aria-hidden />
      </button>
    </nav>
  );
}
