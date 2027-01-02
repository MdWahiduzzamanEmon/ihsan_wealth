"use client";

/** The one place loading placeholders come from: same shapes as the content they stand for. */
import { useSay } from "@/hooks/use-lang";
import { cn } from "@/lib/utils";

/** A still grey block with light passing over it (globals.css `.skeleton`). */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("skeleton rounded-md", className)} />;
}

/** Wraps placeholders so a screen reader hears that something is on its way. */
export function Loading({ label = "Loading", className, children }: { label?: string; className?: string; children: React.ReactNode }) {
  const say = useSay();
  return (
    <div role="status" className={className}>
      <span className="sr-only">{say(label)}</span>
      {children}
    </div>
  );
}

const times = (count: number) => Array.from({ length: count }, (_, i) => i);

export function CardGridSkeleton({ count = 6, card = "h-20", className = "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3", label }: { count?: number; card?: string; className?: string; label?: string }) {
  return (
    <Loading label={label} className={cn("grid gap-3", className)}>
      {times(count).map((i) => <Skeleton key={i} className={cn("rounded-xl", card)} />)}
    </Loading>
  );
}

/** Rows with a round mark, two lines and a figure at the end: records, rankings, sessions. */
export function ListSkeleton({ rows = 4, label }: { rows?: number; label?: string }) {
  return (
    <Loading label={label} className="space-y-3">
      {times(rows).map((i) => (
        <div key={i} aria-hidden className="flex items-center gap-3 rounded-xl border border-emerald-100 bg-white p-4">
          <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-3 w-3/5" />
          </div>
          <Skeleton className="h-5 w-16" />
        </div>
      ))}
    </Loading>
  );
}

/** A page of figures over a list. */
export function DashboardSkeleton({ label, stats = 3, rows = 4 }: { label?: string; stats?: number; rows?: number }) {
  return (
    <div className="space-y-6">
      <CardGridSkeleton label={label} count={stats} card="h-24" className="grid-cols-1 sm:grid-cols-3" />
      <ListSkeleton label={label} rows={rows} />
    </div>
  );
}

/** A whole screen before it is known who is signed in. */
export function PageSkeleton({ label }: { label?: string }) {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-10">
      <Skeleton className="mx-auto h-8 w-48" />
      <Skeleton className="mx-auto h-4 w-72 max-w-full" />
      <DashboardSkeleton label={label} />
    </div>
  );
}

/** A Quran verse: number, Arabic, translation. */
export function VerseSkeleton({ count = 4, label }: { count?: number; label?: string }) {
  return (
    <Loading label={label} className="space-y-3">
      {times(count).map((i) => (
        <div key={i} aria-hidden className="rounded-xl border border-emerald-100 bg-white p-5">
          <div className="mb-4 flex items-center gap-3">
            <Skeleton className="h-8 w-8 rounded-full" />
            <Skeleton className="h-3 w-12" />
          </div>
          <Skeleton className="mb-2 h-7 w-full" />
          <Skeleton className="ml-auto h-7 w-3/4" />
          <div className="mt-4 space-y-2 border-t border-emerald-50 pt-4">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-5/6" />
          </div>
        </div>
      ))}
    </Loading>
  );
}

export function LinesSkeleton({ lines = 4, label }: { lines?: number; label?: string }) {
  return (
    <Loading label={label} className="space-y-3 py-2">
      {times(lines).map((i) => <Skeleton key={i} className={cn("h-4", i === lines - 1 ? "w-2/3" : "w-full")} />)}
    </Loading>
  );
}

export function PriceSkeleton() {
  return (
    <Loading label="Loading prices" className="space-y-3 rounded-xl border p-4">
      <Skeleton className="h-5 w-20" />
      <Skeleton className="h-7 w-full" />
      <Skeleton className="h-8 w-36" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-full" />
    </Loading>
  );
}
