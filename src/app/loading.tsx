import { PageSkeleton } from "@/components/ui/custom/loading-skeleton";

/** Shown at once when a link is followed, while the page is still on its way. */
export default function RouteLoading() {
  return <PageSkeleton />;
}
