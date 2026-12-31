"use client";

/** The chart library is large: whatever draws with it is fetched only when it is about to be shown. */
import dynamic from "next/dynamic";
import { Loading, Skeleton } from "@/components/ui/custom/loading-skeleton";
import { orFailed } from "@/components/ui/custom/load-failed";

const waiting = (className: string) =>
  function ChartPlaceholder() {
    return (
      <Loading>
        <Skeleton className={className} />
      </Loading>
    );
  };

export const HistoryComparisonChart = dynamic(orFailed(() => import("@/components/charts/history-comparison-chart").then((m) => m.HistoryComparisonChart)), { ssr: false, loading: waiting("h-[300px] rounded-xl") });
export const ZakatYearlyChart = dynamic(orFailed(() => import("@/components/charts/profile-charts").then((m) => m.ZakatYearlyChart)), { ssr: false, loading: waiting("h-56 rounded-xl") });
export const SadaqahMonthlyChart = dynamic(orFailed(() => import("@/components/charts/profile-charts").then((m) => m.SadaqahMonthlyChart)), { ssr: false, loading: waiting("h-52 rounded-xl") });
export const SadaqahStats = dynamic(orFailed(() => import("@/components/sadaqah/sadaqah-stats").then((m) => m.SadaqahStats)), { ssr: false, loading: waiting("h-72 rounded-xl") });
export const ReportView = dynamic(orFailed(() => import("@/components/salat-tracker/report-view").then((m) => m.ReportView)), { ssr: false, loading: waiting("h-96 rounded-xl") });
export const SummaryDashboard = dynamic(orFailed(() => import("@/components/dashboard/summary-dashboard").then((m) => m.SummaryDashboard)), { ssr: false, loading: waiting("h-[600px] rounded-xl") });

/** Fetches the result screen ahead of time; a failure shows up when it is asked for. */
export function preloadSummaryDashboard() {
  import("@/components/dashboard/summary-dashboard").catch(() => {});
}
