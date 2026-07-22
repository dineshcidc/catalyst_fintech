import type { ReactNode } from "react";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

interface BaseLayoutProps {
  title?: string;
  description?: string;
  children: ReactNode;
}

/**
 * Landing shell: renders the decorative background (line grid + soft accent
 * glows) behind the page content.
 */
export default function BaseLayout({
  title = "Catalyst",
  description = "Catalyst — moving ideas, driving impact, building our future.",
  children,
}: BaseLayoutProps) {
  useDocumentMeta(title, description);

  return (
    <>
      {/* Decorative background: line grid + soft accent glows */}
      <div className="bg-decor" aria-hidden="true">
        <div className="bg-decor__grid" />
        <div className="bg-decor__glow bg-decor__glow--one" />
        <div className="bg-decor__glow bg-decor__glow--two" />
      </div>

      {children}
    </>
  );
}
