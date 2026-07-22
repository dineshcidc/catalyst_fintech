import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { PAGES } from "@/lib/content";
import { useClickOutside } from "@/hooks/useClickOutside";
import { CheckIcon, ChevronDownIcon, SearchIcon } from "@/components/icons";

interface PageNavMenuProps {
  currentPage: number;
}

/** "Jump to page" dropdown: opens on click or "/", closes on outside/Escape. */
export default function PageNavMenu({ currentPage }: PageNavMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useClickOutside(containerRef, () => setIsOpen(false), isOpen);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      } else if (
        event.key === "/" &&
        !containerRef.current?.contains(document.activeElement)
      ) {
        event.preventDefault();
        setIsOpen(true);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div ref={containerRef} className="relative w-full max-w-sm">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="flex h-10 w-full items-center gap-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] pl-3.5 pr-3 text-left text-sm text-[var(--color-muted)] outline-none transition-all hover:border-[var(--color-accent)] focus:border-[var(--color-accent)] focus:bg-white focus:ring-4 focus:ring-[var(--color-accent)]/10"
      >
        <SearchIcon className="h-4 w-4 shrink-0 text-[var(--color-muted)]" />
        <span className="flex-1 truncate">Jump to page…</span>
        <ChevronDownIcon
          className={`h-4 w-4 shrink-0 text-[var(--color-muted)] transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          className="absolute left-0 right-0 top-[calc(100%+0.4rem)] z-50 overflow-hidden rounded-xl border border-[var(--color-border)] bg-white p-1.5 shadow-xl shadow-black/5"
        >
          {PAGES.map((page) => {
            const isCurrent = page.page === currentPage;
            return (
              <Link
                key={page.page}
                to={page.slug}
                role="option"
                aria-selected={isCurrent}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-2 rounded-lg px-2 py-1.5 transition-colors ${
                  isCurrent ? "bg-neutral-100" : "hover:bg-neutral-50"
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-bold ${
                    isCurrent
                      ? "bg-neutral-200 text-[var(--color-ink)]"
                      : "bg-[var(--color-accent-soft)] text-[var(--color-accent)]"
                  }`}
                >
                  {page.page}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold text-[var(--color-ink)]">
                    {page.title}
                  </span>
                  <span className="block text-[11px] text-[var(--color-muted)]">
                    Page {page.page}
                  </span>
                </span>
                {isCurrent && (
                  <CheckIcon className="h-3.5 w-3.5 shrink-0 text-[var(--color-muted)]" />
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
