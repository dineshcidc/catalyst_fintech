import type { ReactNode } from "react";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

interface DocLayoutProps {
  title?: string;
  description?: string;
  children: ReactNode;
}

/** Minimal shell for knowledge-base pages (no decorative background). */
export default function DocLayout({
  title = "Catalyst",
  description = "Catalyst knowledge base.",
  children,
}: DocLayoutProps) {
  useDocumentMeta(title, description);

  return <>{children}</>;
}
