import type { ExecutionPlan as ExecutionPlanData } from "@/lib/content";
import { CheckIcon } from "@/components/icons";
import ImageZoom from "@/components/ImageZoom";
import templateImage from "@/assets/Template.png";

interface ExecutionPlanProps {
  plan: ExecutionPlanData;
}

/**
 * Page 3 — a bespoke "execution plan" layout: a lead subtitle, a vertical
 * roadmap of build steps (actions + output chips, with the template image on
 * the step that calls for it), and an end-to-end process flow diagram.
 */
export default function ExecutionPlan({ plan }: ExecutionPlanProps) {
  const { subtitle, intro, steps } = plan;

  return (
    <div className="flex flex-col gap-14">
      {/* Lead subtitle */}
      {subtitle && (
        <p className="-mt-2 text-lg leading-relaxed text-[var(--color-muted)]">
          {subtitle}
        </p>
      )}

      {/* Build steps */}
      <section>
        {intro && (
          <h2 className="text-xl font-bold tracking-tight text-[var(--color-ink)] sm:text-2xl">
            {intro}
          </h2>
        )}

        <ol className="mt-7 flex flex-col">
          {steps.map((step, index) => {
            const isLast = index === steps.length - 1;
            return (
              <li key={step.title} className="flex gap-4 pb-6 last:pb-0 sm:gap-6">
                {/* Roadmap rail */}
                <div className="flex flex-col items-center">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-accent-soft)] text-lg font-bold text-[var(--color-accent)]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {!isLast && (
                    <span className="mt-2 w-0.5 flex-1 rounded-full bg-[var(--color-border)]" />
                  )}
                </div>

                {/* Step card */}
                <article className="flex-1 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6">
                  <p className="text-[0.7rem] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                    Step {index + 1}
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-[var(--color-ink)] sm:text-xl">
                    {step.title}
                  </h3>

                  {step.actions.length > 0 && (
                    <ul className="mt-4 space-y-2.5">
                      {step.actions.map((action, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2.5 text-[0.95rem] leading-relaxed text-[var(--color-ink)]"
                        >
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                            <CheckIcon className="h-3.5 w-3.5" />
                          </span>
                          {action}
                        </li>
                      ))}
                    </ul>
                  )}

                  {step.outputs.length > 0 && (
                    <div className="mt-5 rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-canvas)] p-4">
                      <p className="text-[0.7rem] font-bold uppercase tracking-[0.14em] text-[var(--color-muted)]">
                        Output
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {step.outputs.map((output, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-sm font-medium text-[var(--color-ink)]"
                          >
                            {output}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {step.hasImage && (
                    <div className="mt-5">
                      <ImageZoom
                        src={templateImage}
                        alt="Standard Knowledge Template"
                        caption="Standard Knowledge Template — used for every topic"
                      />
                    </div>
                  )}
                </article>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
