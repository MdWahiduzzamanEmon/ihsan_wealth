import { ACTION_TEXTS } from "@/lib/action-texts";
import type { TransLang } from "@/lib/islamic-content";

/** Said when something could not be stored, with the way to try again where there is one. */
export function SaveFailed({ lang, onRetry }: { lang: TransLang; onRetry?: () => void }) {
  const t = ACTION_TEXTS[lang];
  return (
    <div role="alert" className="mt-3 flex flex-wrap items-center justify-center gap-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
      {t.saveFailed}
      {onRetry && (
        <button type="button" onClick={onRetry} className="min-h-8 rounded-md border border-red-300 px-3 font-medium hover:bg-red-100">
          {t.retry}
        </button>
      )}
    </div>
  );
}
