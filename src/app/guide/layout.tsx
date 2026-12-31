import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/guide");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
