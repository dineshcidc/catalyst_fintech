import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import type { KbSection } from "@/lib/content";
import { PAGES, type Language } from "@/lib/content";
import {
  ArrowLeftIcon,
  BookIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  LogoBoltIcon,
} from "@/components/icons";
import KbAccordion from "./KbAccordion";
import LanguageSwitch from "./LanguageSwitch";
import PageNavMenu from "./PageNavMenu";

interface KbReaderProps {
  currentPage: number;
  pageTitle: string;
  eyebrow?: string;
  /** Accordion content. Ignored when `children` is provided. */
  sectionsEn?: KbSection[];
  /** Optional Tamil variant; when present, a language switch is shown. */
  sectionsTa?: KbSection[];
  /** Section number into which the AI chat mock is injected. */
  aiMockSection?: number;
  /** When set, a back arrow (opposite the title) links here. */
  backTo?: string;
  /** Label for the back link. Defaults to "Back". */
  backLabel?: string;
  /** Custom page content that replaces the default accordion. */
  children?: ReactNode;
}

/**
 * Shared knowledge-base shell: sticky header + footer, page navigation, and an
 * optional language switch. Renders `children` as the page content, or falls
 * back to an accordion built from `sectionsEn` / `sectionsTa`.
 */
export default function KbReader({
  currentPage,
  pageTitle,
  eyebrow = "Knowledge Base",
  sectionsEn,
  sectionsTa,
  aiMockSection,
  backTo,
  backLabel = "Back",
  children,
}: KbReaderProps) {
  const [language, setLanguage] = useState<Language>("en");

  const hasTamil = Boolean(sectionsTa?.length);
  const totalPages = PAGES.length;
  const currentIndex = PAGES.findIndex((page) => page.page === currentPage);
  const prevPage = currentIndex > 0 ? PAGES[currentIndex - 1] : null;
  const nextPage =
    currentIndex >= 0 && currentIndex < totalPages - 1
      ? PAGES[currentIndex + 1]
      : null;

  const activeSections =
    language === "ta" && sectionsTa ? sectionsTa : (sectionsEn ?? []);

  return (
    <div className="flex min-h-screen flex-col">
      {/* Sticky header */}
      <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-[4.25rem] max-w-6xl items-center gap-4 px-4 sm:px-6">
          {/* Left: brand */}
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2.5 font-bold tracking-tight text-[var(--color-ink)]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-accent)] text-white shadow-sm shadow-[var(--color-accent)]/30">
              <LogoBoltIcon className="h-4 w-4" />
            </span>
            <span className="text-lg">Catalyst</span>
          </Link>

          {/* Center: page selector */}
          <div className="flex flex-1 justify-center px-2">
            <PageNavMenu currentPage={currentPage} />
          </div>

          {/* Right: page count */}
          <div className="hidden shrink-0 items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] px-3 py-2 text-sm text-[var(--color-muted)] sm:flex">
            <BookIcon className="h-4 w-4 text-[var(--color-accent)]" />
            <span>
              Page{" "}
              <span className="font-bold text-[var(--color-ink)]">
                {currentPage}
              </span>{" "}
              <span className="text-[var(--color-muted)]">of</span> {totalPages}
            </span>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1">
        <div className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-6 sm:py-14">
          {/* Page heading + language switch */}
          <div className="mb-8 flex flex-col gap-4 border-b border-[var(--color-border)] pb-6 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                {eyebrow}
              </p>
              <h1 className="mt-1 text-3xl font-bold tracking-tight text-[var(--color-ink)]">
                {pageTitle}
              </h1>
            </div>

            {backTo ? (
              <Link
                to={backTo}
                className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-[var(--color-border)] bg-white px-4 py-2 text-sm font-semibold text-[var(--color-ink)] transition hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
              >
                <ArrowLeftIcon className="h-4 w-4" />
                {backLabel}
              </Link>
            ) : (
              hasTamil && (
                <LanguageSwitch value={language} onChange={setLanguage} />
              )
            )}
          </div>

          {/* Rendered content */}
          {children ?? (
            <KbAccordion sections={activeSections} aiMockSection={aiMockSection} />
          )}
        </div>
      </main>

      {/* Sticky footer */}
      <footer className="sticky bottom-0 z-40 border-t border-[var(--color-border)] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Previous */}
          {prevPage ? (
            <Link
              to={prevPage.slug}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-white px-4 py-2 text-sm font-semibold text-[var(--color-ink)] transition hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
            >
              <ChevronLeftIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Previous</span>
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="inline-flex cursor-not-allowed items-center gap-2 rounded-full border border-[var(--color-border)] bg-white px-4 py-2 text-sm font-semibold text-[var(--color-muted)] opacity-50"
            >
              <ChevronLeftIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Previous</span>
            </button>
          )}

          {/* Center: page indicator */}
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-[var(--color-muted)]">
              Page {currentPage} of {totalPages}
            </span>
            <span className="flex items-center gap-1.5">
              {PAGES.map((page) => (
                <span
                  key={page.page}
                  className={`h-1.5 rounded-full transition-all ${
                    page.page === currentPage
                      ? "w-6 bg-[var(--color-accent)]"
                      : "w-1.5 bg-[var(--color-border)]"
                  }`}
                />
              ))}
            </span>
          </div>

          {/* Next */}
          {nextPage ? (
            <Link
              to={nextPage.slug}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--color-accent)] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--color-accent-hover)] hover:shadow-md"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRightIcon className="h-4 w-4" />
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="inline-flex cursor-not-allowed items-center gap-2 rounded-full bg-[var(--color-accent)] px-5 py-2 text-sm font-semibold text-white opacity-50"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRightIcon className="h-4 w-4" />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
