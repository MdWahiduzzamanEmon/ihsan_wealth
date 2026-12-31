import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/auth/login");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
