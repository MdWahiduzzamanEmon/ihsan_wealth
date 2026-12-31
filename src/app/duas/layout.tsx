import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/duas");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
