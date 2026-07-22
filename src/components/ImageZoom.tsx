import { useEffect, useState } from "react";
import { useLockBodyScroll } from "@/hooks/useLockBodyScroll";
import { CloseIcon, EyeIcon } from "@/components/icons";

interface ImageZoomProps {
  src: string;
  alt: string;
  caption?: string;
}

/** An inline image that opens full-size in a lightbox on click. */
export default function ImageZoom({ src, alt, caption }: ImageZoomProps) {
  const [isOpen, setIsOpen] = useState(false);

  useLockBodyScroll(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return (
    <figure className="m-0">
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={`View "${alt}" full size`}
        className="group relative block w-full cursor-zoom-in overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] transition-all duration-300"
      >
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="block h-auto w-full object-contain transition-transform duration-500 group-hover:scale-[1.02]"
        />
        <span
          className="absolute inset-0 flex items-center justify-center bg-[var(--color-ink)]/0 opacity-0 transition-all duration-300 group-hover:bg-[var(--color-ink)]/20 group-hover:opacity-100"
          aria-hidden="true"
        >
          <span className="flex h-12 w-12 scale-90 items-center justify-center rounded-full bg-white/90 text-[var(--color-ink)] shadow-lg backdrop-blur transition-transform duration-300 group-hover:scale-100">
            <EyeIcon className="h-5 w-5" />
          </span>
        </span>
      </button>

      {caption && (
        <figcaption className="mt-2 text-center text-xs text-[var(--color-muted)]">
          {caption}
        </figcaption>
      )}

      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[var(--color-ink)]/80 p-4 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`${alt}, full size`}
          onClick={(event) => {
            if (event.target === event.currentTarget) setIsOpen(false);
          }}
        >
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close"
            className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-[var(--color-ink)] shadow-lg transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <CloseIcon className="h-6 w-6" />
          </button>
          <img
            src={src}
            alt={`${alt}, full size`}
            className="mx-auto block max-h-[90vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl"
          />
        </div>
      )}
    </figure>
  );
}
