import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/daily-report");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
