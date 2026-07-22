import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import catalystImage from "@/assets/catalyst.png";
import { ROUTES } from "@/constants/routes";
import { useLockBodyScroll } from "@/hooks/useLockBodyScroll";
import {
  ArrowRightIcon,
  CheckBadgeIcon,
  CloseIcon,
  EyeIcon,
} from "@/components/icons";

/** Delay before the Start button navigates, so the spinner is perceptible. */
const START_NAV_DELAY_MS = 700;

/**
 * Hero — two-column, vertically centered landing section.
 * Left: brand messaging, task badge + primary CTA. Right: hero illustration
 * that opens in a full-width lightbox on click.
 */
export default function Hero() {
  const navigate = useNavigate();
  const [isNavigating, setIsNavigating] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  useLockBodyScroll(isLightboxOpen);

  const handleStart = () => {
    if (isNavigating) return;
    setIsNavigating(true);
    setTimeout(() => navigate(ROUTES.page1), START_NAV_DELAY_MS);
  };

  // Close the lightbox on Escape.
  useEffect(() => {
    if (!isLightboxOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsLightboxOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isLightboxOpen]);

  return (
    <>
      <section className="mx-auto flex min-h-screen max-w-6xl flex-col items-center gap-12 px-6 py-20 md:flex-row md:gap-14 md:py-0 lg:gap-16">
        {/* Left: messaging */}
        <div className="flex-1 text-center md:text-left">
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-1.5 text-xs font-medium tracking-wide text-[var(--color-muted)] shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent)]" />
            Catalyst Initiative
          </span>

          <h1 className="mt-6 text-5xl font-bold leading-[1.03] tracking-tight text-[var(--color-ink)] sm:text-6xl lg:text-7xl">
            Catalyst
          </h1>

          <p className="mt-4 text-xl font-medium text-[var(--color-ink)] sm:text-2xl">
            Moving Ideas, Driving Impact, Building Our Future
          </p>

          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[var(--color-muted)] sm:text-lg md:mx-0">
            We are a self-motivated team of champions driving key initiatives that
            create long-term value for the organization.
          </p>

          {/* Task badge */}
          <div className="mt-7 flex justify-center md:justify-start">
            <div className="inline-flex items-center gap-3.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-2.5 pr-5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                <CheckBadgeIcon className="h-5 w-5" />
              </span>
              <span className="text-left">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                  Task Name
                </span>
                <span className="mt-0.5 block text-lg font-bold leading-tight text-[var(--color-ink)] sm:text-xl">
                  Fintech Domain Knowledge Base
                </span>
              </span>
            </div>
          </div>

          <div className="mt-8 flex justify-center md:justify-start">
            <button
              type="button"
              onClick={handleStart}
              disabled={isNavigating}
              className="group inline-flex min-w-[10rem] items-center justify-center gap-2 rounded-full bg-[var(--color-accent)] px-8 py-3.5 text-base font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[var(--color-accent-hover)] hover:shadow-lg hover:shadow-[var(--color-accent)]/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)] disabled:pointer-events-none"
            >
              {isNavigating ? (
                <span className="inline-flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Loading…
                </span>
              ) : (
                <span className="inline-flex items-center gap-2">
                  Start
                  <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Right: hero illustration (click to open full-width lightbox) */}
        <div className="flex-1">
          <button
            type="button"
            onClick={() => setIsLightboxOpen(true)}
            aria-label="View image full size"
            className="group relative block w-full cursor-zoom-in overflow-hidden rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-md transition-all duration-300 hover:shadow-xl md:max-w-xl lg:max-w-2xl"
          >
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[var(--color-accent-soft)] via-transparent to-transparent"
              aria-hidden="true"
            />

            <img
              src={catalystImage}
              alt="Catalyst"
              className="relative h-auto w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
              loading="eager"
            />

            {/* Hover overlay with eye icon */}
            <span
              className="absolute inset-0 flex items-center justify-center bg-[var(--color-ink)]/0 opacity-0 transition-all duration-300 group-hover:bg-[var(--color-ink)]/25 group-hover:opacity-100"
              aria-hidden="true"
            >
              <span className="flex h-14 w-14 scale-90 items-center justify-center rounded-full bg-white/90 text-[var(--color-ink)] shadow-lg backdrop-blur transition-transform duration-300 group-hover:scale-100">
                <EyeIcon className="h-6 w-6" />
              </span>
            </span>
          </button>
        </div>
      </section>

      {/* Full-width lightbox */}
      {isLightboxOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[var(--color-ink)]/80 p-4 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Catalyst image, full size"
          onClick={(event) => {
            if (event.target === event.currentTarget) setIsLightboxOpen(false);
          }}
        >
          <button
            type="button"
            onClick={() => setIsLightboxOpen(false)}
            aria-label="Close"
            className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-[var(--color-ink)] shadow-lg transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <CloseIcon className="h-6 w-6" />
          </button>

          <img
            src={catalystImage}
            alt="Catalyst, full size"
            className="mx-auto block max-h-[90vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl"
          />
        </div>
      )}
    </>
  );
}
