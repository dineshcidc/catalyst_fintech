import type { SolutionDoc, SolutionSection } from "@/lib/solution";
import ImageZoom from "@/components/ImageZoom";
import {
  CheckIcon,
  CloseIcon,
  FlagIcon,
  InfoIcon,
  LayersIcon,
  ListChecksIcon,
  TableIcon,
  UsersIcon,
} from "@/components/icons";

interface SolutionViewProps {
  doc: SolutionDoc;
  /** Optional image (e.g. a reference template). */
  image?: { src: string; alt: string; caption?: string };
  /** Where the image renders relative to the content. Defaults to "top". */
  imagePosition?: "top" | "bottom";
}

type Kind = "table" | "tree" | "exclude" | "checklist" | "grid" | "prose";

function classify(section: SolutionSection): Kind {
  if (section.table) return "table";
  const t = section.title.toLowerCase();
  if (t.includes("out of scope") || t.includes("not include")) return "exclude";
  if (t.includes("principle")) return "checklist";
  if (t.includes("audience")) return "tree";
  if (section.subsections.length > 0) return "grid";
  return "prose";
}

/** Split a "Label — description" item into its two parts, if it fits. */
const LABEL_RE = /^(.{2,40}?)\s+[—–-]\s+(.+)$/;
function splitLabel(item: string): { label: string; desc: string } | null {
  const m = item.match(LABEL_RE);
  return m ? { label: m[1].trim(), desc: m[2].trim() } : null;
}

/**
 * Content for a single task-solution page. Rendered inside the shared KbReader
 * shell (which provides the common header/footer, the title, and the back
 * arrow). Each Markdown section is styled by intent: scope prose, an
 * "out of scope" grid, a taxonomy card grid, and a principles checklist.
 *
 * Surfaces use neutral light-grey (#f4f3f0 panels, #e8e6e1 boxes); the coral
 * accent is kept minimal — small icons, checks, and bullet dots only.
 */
export default function SolutionView({
  doc,
  image,
  imagePosition = "top",
}: SolutionViewProps) {
  const imageNode = image ? (
    <ImageZoom src={image.src} alt={image.alt} caption={image.caption} />
  ) : null;

  return (
    <div className="flex flex-col gap-8">
      {imagePosition === "top" && imageNode}

      {doc.epic && (
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-muted)]">
          <FlagIcon className="h-3.5 w-3.5 text-[var(--color-accent)]" />
          Epic&nbsp;·&nbsp;
          <span className="text-[var(--color-ink)]">{doc.epic}</span>
        </span>
      )}

      <div className="flex flex-col gap-6">
        {doc.sections.map((section) => (
          <SectionCard key={section.title} section={section} />
        ))}
      </div>

      {imagePosition === "bottom" && imageNode}
    </div>
  );
}

function SectionCard({ section }: { section: SolutionSection }) {
  const kind = classify(section);

  const icon = {
    table: <TableIcon className="h-4 w-4" />,
    tree: <UsersIcon className="h-4 w-4" />,
    exclude: <CloseIcon className="h-4 w-4" />,
    checklist: <ListChecksIcon className="h-4 w-4" />,
    grid: <LayersIcon className="h-4 w-4" />,
    prose: <InfoIcon className="h-4 w-4" />,
  }[kind];

  const chapterCount = section.subsections.reduce((n, s) => n + s.items.length, 0);
  const isTaxonomy =
    kind === "grid" && section.title.toLowerCase().includes("taxonomy");
  const badge =
    kind === "grid"
      ? isTaxonomy
        ? `${section.subsections.length} parts · ${chapterCount} chapters`
        : `${section.subsections.length} sections`
      : undefined;

  return (
    <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-7">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e8e6e1] text-[var(--color-accent)]">
            {icon}
          </span>
          <h2 className="text-lg font-bold tracking-tight text-[var(--color-ink)] sm:text-xl">
            {section.title}
          </h2>
        </div>
        {badge && (
          <span className="hidden shrink-0 rounded-full border border-[var(--color-border)] bg-[#f8f7f5] px-3 py-1 text-xs font-semibold text-[var(--color-muted)] sm:inline">
            {badge}
          </span>
        )}
      </div>

      {/* Body */}
      <div className="mt-5">
        {section.paragraphs.length > 0 && (
          <div
            className={`space-y-3 leading-relaxed ${
              kind === "exclude"
                ? "mb-5 text-[0.95rem] text-[var(--color-muted)]"
                : "text-[0.98rem] text-[var(--color-ink)]"
            }`}
          >
            {section.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        )}

        {kind === "table" && section.table && (
          <div className="overflow-hidden rounded-xl border border-[var(--color-border)]">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[0.9rem]">
                <thead>
                  <tr className="bg-[#f8f7f5]">
                    {section.table.headers.map((h, i) => (
                      <th
                        key={i}
                        className="border-b border-[var(--color-border)] px-4 py-3.5 font-bold text-[var(--color-ink)]"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {section.table.rows.map((row, i) => (
                    <tr
                      key={i}
                      className="border-b border-[var(--color-border)] last:border-0"
                    >
                      {row.map((cell, j) => (
                        <td
                          key={j}
                          className={`px-4 py-4 align-top ${
                            j === 0
                              ? "font-semibold text-[var(--color-ink)]"
                              : "text-[var(--color-muted)]"
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {kind === "tree" && section.items.length > 0 && (
          <div className={section.paragraphs.length > 0 ? "mt-5" : ""}>
            {/* Root node */}
            <div className="flex w-fit items-center gap-2.5 rounded-lg border border-[var(--color-border)] bg-[#f8f7f5] px-3 py-1.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#e8e6e1] text-[var(--color-accent)]">
                <UsersIcon className="h-3.5 w-3.5" />
              </span>
              <span className="text-[0.85rem] font-bold text-[var(--color-ink)]">
                Roles
              </span>
            </div>
            {/* Branches */}
            <ul className="ml-5 flex flex-col">
              {section.items.map((it, i) => {
                const parts = splitLabel(it);
                const isLast = i === section.items.length - 1;
                return (
                  <li key={i} className="relative flex items-center pl-6">
                    {/* vertical spine */}
                    <span
                      className={`absolute left-0 top-0 w-0.5 bg-[var(--color-border)] ${
                        isLast ? "h-1/2" : "h-full"
                      }`}
                    />
                    {/* horizontal connector */}
                    <span className="absolute left-0 top-1/2 h-0.5 w-5 -translate-y-1/2 bg-[var(--color-border)]" />
                    <span className="my-2.5 rounded-lg border border-[var(--color-border)] bg-[#f8f7f5] px-3.5 py-2 text-[0.9rem] font-semibold text-[var(--color-ink)]">
                      {parts ? parts.label : it}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {kind === "prose" && section.items.length > 0 && (
          <ul
            className={`divide-y divide-[var(--color-border)] ${
              section.paragraphs.length > 0 ? "mt-3" : ""
            }`}
          >
            {section.items.map((it, i) => {
              const parts = splitLabel(it);
              return (
                <li
                  key={i}
                  className="flex items-start gap-3 py-5 first:pt-0 last:pb-0"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#e6f4e6] text-[#3f9142]">
                    <CheckIcon className="h-3.5 w-3.5" />
                  </span>
                  <span className="min-w-0 text-[0.92rem] leading-relaxed">
                    {parts ? (
                      <>
                        <span className="font-bold text-[var(--color-ink)]">
                          {parts.label}
                        </span>
                        <span className="text-[var(--color-muted)]">
                          {" — "}
                          {parts.desc}
                        </span>
                      </>
                    ) : (
                      <span className="text-[var(--color-ink)]">{it}</span>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        )}

        {kind === "exclude" && (
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {section.items.map((it, i) => (
              <li
                key={i}
                className="flex items-start gap-2.5 rounded-xl border border-[var(--color-border)] bg-[#f8f7f5] px-3.5 py-2.5 text-[0.9rem]"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e8e6e1] text-[var(--color-muted)]">
                  <CloseIcon className="h-3 w-3" />
                </span>
                <span className="text-[var(--color-ink)]">{it}</span>
              </li>
            ))}
          </ul>
        )}

        {kind === "checklist" && (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {section.items.map((it, i) => (
              <div
                key={i}
                className="flex items-start gap-2.5 rounded-xl border border-[var(--color-border)] bg-[#f8f7f5] px-3.5 py-3 text-[0.9rem]"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e8e6e1] text-[var(--color-accent)]">
                  <CheckIcon className="h-3 w-3" />
                </span>
                <span className="font-medium text-[var(--color-ink)]">{it}</span>
              </div>
            ))}
          </div>
        )}

        {kind === "grid" && (
          <div className="grid gap-4 sm:grid-cols-2">
            {section.subsections.map((sub, i) => (
              <div
                key={sub.title}
                className="rounded-xl border border-[var(--color-border)] bg-[#f8f7f5] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-sm font-bold text-[var(--color-ink)]">
                      {i + 1}
                    </span>
                    <h3 className="truncate text-[0.95rem] font-bold leading-tight text-[var(--color-ink)]">
                      {sub.title.replace(/^(?:Part\s+)?\d+\s*[.)—–-]\s*/i, "")}
                    </h3>
                  </div>
                  {isTaxonomy && (
                    <span className="shrink-0 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 text-[0.68rem] font-semibold text-[var(--color-muted)]">
                      {sub.items.length}
                    </span>
                  )}
                </div>
                <ul className="mt-3 space-y-2.5 border-t border-[var(--color-border)] pt-3">
                  {sub.items.map((it, j) => (
                    <li
                      key={j}
                      className="flex items-center gap-2 text-[0.88rem] text-[var(--color-ink)]"
                    >
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-accent)]" />
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
