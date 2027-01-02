const BENGALI = /[ঀ-৿]/;

/** A field's name with the reader's own beside it. In Bangla the Bangla stands alone. */
export function Named({ en, local, className }: { en: string; local?: string; className?: string }) {
  if (local && BENGALI.test(local)) return <>{local}</>;
  return (
    <>
      {en}
      {local && <span className={className ?? "text-xs font-normal text-emerald-700 ml-1"}>{local}</span>}
    </>
  );
}
