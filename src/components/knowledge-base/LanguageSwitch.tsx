import type { Language } from "@/lib/content";

interface LanguageSwitchProps {
  value: Language;
  onChange: (language: Language) => void;
}

const LANGUAGES: { code: Language; label: string }[] = [
  { code: "en", label: "English" },
  { code: "ta", label: "தமிழ்" },
];

/** English / Tamil segmented toggle for bilingual knowledge-base pages. */
export default function LanguageSwitch({ value, onChange }: LanguageSwitchProps) {
  return (
    <div
      className="inline-flex shrink-0 items-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] p-1"
      role="tablist"
      aria-label="Content language"
    >
      {LANGUAGES.map(({ code, label }) => {
        const isActive = value === code;
        return (
          <button
            key={code}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(code)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
              isActive
                ? "bg-[var(--color-accent)] text-white"
                : "text-[var(--color-muted)]"
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
