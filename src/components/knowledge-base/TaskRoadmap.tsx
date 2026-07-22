import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import type {
  RoadmapSubtask,
  RoadmapTask,
  TaskRoadmap as TaskRoadmapData,
} from "@/lib/content";
import { SOLUTION_ROUTES } from "@/constants/routes";
import {
  CheckIcon,
  ChevronDownIcon,
  ClipboardCheckIcon,
  EyeIcon,
  FlagIcon,
  LayersIcon,
  ListChecksIcon,
} from "@/components/icons";

interface TaskRoadmapProps {
  roadmap: TaskRoadmapData;
}

/** Progress state a subtask can be in. Cycled in this order on click. */
type Status = "planned" | "in-progress" | "done";
const NEXT_STATUS: Record<Status, Status> = {
  planned: "in-progress",
  "in-progress": "done",
  done: "planned",
};

const STORAGE_KEY = "catalyst-roadmap-progress-v1";

/** Green isn't a theme token; keep the "done" palette local to this page. */
const DONE = {
  text: "#3f9142",
  ring: "#4caf50",
  soft: "#eef6ee",
  border: "#cde6cd",
};

type StatusMap = Record<string, Status>;

function loadStatuses(): StatusMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StatusMap) : {};
  } catch {
    return {};
  }
}

/**
 * Page 4 — the master project roadmap. An overview panel with a live progress
 * ring + stat tiles sits above a vertical milestone timeline of every task.
 * Each subtask is a card whose status (planned → in-progress → done) is toggled
 * by clicking its dot and persisted to localStorage, so the page doubles as a
 * real, self-serve progress tracker.
 */
export default function TaskRoadmap({ roadmap }: TaskRoadmapProps) {
  const { epic, tasks, totals } = roadmap;

  const [statuses, setStatuses] = useState<StatusMap>(loadStatuses);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(statuses));
    } catch {
      /* storage may be unavailable (private mode); tracking is best-effort */
    }
  }, [statuses]);

  const statusOf = useCallback(
    (id: string): Status => statuses[id] ?? "planned",
    [statuses],
  );

  const cycle = useCallback((id: string) => {
    setStatuses((prev) => ({
      ...prev,
      [id]: NEXT_STATUS[prev[id] ?? "planned"],
    }));
  }, []);

  const toggleExpand = useCallback((id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const allSubtaskIds = useMemo(
    () => tasks.flatMap((t) => t.subtasks.map((s) => s.id)),
    [tasks],
  );

  /** Count done / in-progress across a set of subtask ids. */
  const tally = useCallback(
    (ids: string[]) => {
      let done = 0;
      let wip = 0;
      for (const id of ids) {
        const s = statusOf(id);
        if (s === "done") done++;
        else if (s === "in-progress") wip++;
      }
      return { done, wip, total: ids.length };
    },
    [statusOf],
  );

  const overall = useMemo(() => tally(allSubtaskIds), [tally, allSubtaskIds]);
  const percent = overall.total
    ? Math.round((overall.done / overall.total) * 100)
    : 0;

  const expandableIds = useMemo(
    () =>
      tasks.flatMap((t) =>
        t.subtasks.filter((s) => s.groups.length > 0).map((s) => s.id),
      ),
    [tasks],
  );
  const allExpanded =
    expandableIds.length > 0 && expandableIds.every((id) => expanded.has(id));

  return (
    <div className="flex flex-col gap-12">
      {/* ---------- Overview panel ---------- */}
      <section className="overflow-hidden rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
        <div className="flex flex-col gap-8 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-accent)]">
              <FlagIcon className="h-4 w-4" />
              Master Roadmap
            </p>
            <h2 className="mt-3 text-2xl font-bold leading-tight tracking-tight text-[var(--color-ink)] sm:text-[1.7rem]">
              {epic}
            </h2>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-[var(--color-muted)]">
              The full plan for the project — every task and subtask in one
              place. Tap a subtask&rsquo;s status dot to move it through{" "}
              <span className="font-semibold text-[var(--color-ink)]">
                Planned → In&nbsp;progress → Done
              </span>
              . Your progress is saved automatically on this device.
            </p>
          </div>

          <ProgressRing
            percent={percent}
            done={overall.done}
            wip={overall.wip}
            total={overall.total}
          />
        </div>

        {/* Stat tiles */}
        <div className="grid grid-cols-2 border-t border-[var(--color-border)] sm:grid-cols-4">
          <StatTile
            icon={<ClipboardCheckIcon className="h-4 w-4" />}
            label="Tasks"
            value={totals.tasks}
          />
          <StatTile
            icon={<ListChecksIcon className="h-4 w-4" />}
            label="Subtasks"
            value={totals.subtasks}
          />
          <StatTile
            icon={<LayersIcon className="h-4 w-4" />}
            label="Topics"
            value={totals.topics}
          />
          <StatTile
            icon={<CheckIcon className="h-4 w-4" />}
            label="Completed"
            value={`${overall.done}/${overall.total}`}
            accent="done"
          />
        </div>
      </section>

      {/* ---------- Legend + expand control ---------- */}
      <div className="-mb-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[var(--color-muted)]">
          <LegendDot status="planned" label="Planned" />
          <LegendDot status="in-progress" label="In progress" />
          <LegendDot status="done" label="Done" />
        </div>
        {expandableIds.length > 0 && (
          <button
            type="button"
            onClick={() =>
              setExpanded(allExpanded ? new Set() : new Set(expandableIds))
            }
            className="text-xs font-semibold text-[var(--color-accent)] transition hover:text-[var(--color-accent-hover)]"
          >
            {allExpanded ? "Collapse all topics" : "Expand all topics"}
          </button>
        )}
      </div>

      {/* ---------- Timeline of tasks ---------- */}
      <ol className="flex flex-col">
        {tasks.map((task, index) => (
          <TaskBlock
            key={task.code}
            task={task}
            index={index}
            isLast={index === tasks.length - 1}
            stats={tally(task.subtasks.map((s) => s.id))}
            statusOf={statusOf}
            cycle={cycle}
            expanded={expanded}
            toggleExpand={toggleExpand}
          />
        ))}
      </ol>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Task milestone                                                      */
/* ------------------------------------------------------------------ */

interface TaskBlockProps {
  task: RoadmapTask;
  index: number;
  isLast: boolean;
  stats: { done: number; wip: number; total: number };
  statusOf: (id: string) => Status;
  cycle: (id: string) => void;
  expanded: Set<string>;
  toggleExpand: (id: string) => void;
}

function TaskBlock({
  task,
  index,
  isLast,
  stats,
  statusOf,
  cycle,
  expanded,
  toggleExpand,
}: TaskBlockProps) {
  const complete = stats.total > 0 && stats.done === stats.total;
  const pct = stats.total ? Math.round((stats.done / stats.total) * 100) : 0;

  return (
    <li className="flex gap-4 pb-8 last:pb-0 sm:gap-6">
      {/* Rail */}
      <div className="flex flex-col items-center">
        <span
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-base font-bold transition-colors"
          style={
            complete
              ? { backgroundColor: DONE.ring, color: "#fff" }
              : {
                  backgroundColor: "var(--color-accent-soft)",
                  color: "var(--color-accent)",
                }
          }
        >
          {complete ? (
            <CheckIcon className="h-5 w-5" />
          ) : (
            String(index + 1).padStart(2, "0")
          )}
        </span>
        {!isLast && (
          <span className="mt-2 w-0.5 flex-1 rounded-full bg-[var(--color-border)]" />
        )}
      </div>

      {/* Card */}
      <article className="flex-1 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.14em] text-[var(--color-accent)]">
              Task {task.code}
            </p>
            <h3 className="mt-1 text-lg font-bold text-[var(--color-ink)] sm:text-xl">
              {task.title}
            </h3>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-[var(--color-border)] bg-[var(--color-canvas)] px-3 py-1 text-xs font-semibold text-[var(--color-muted)]">
            {stats.done}/{stats.total} done
          </span>
        </div>

        {/* Per-task progress bar */}
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-border)]">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${pct}%`,
              backgroundColor: complete ? DONE.ring : "var(--color-accent)",
            }}
          />
        </div>

        {/* Subtasks */}
        <ul className="mt-5 flex flex-col gap-3">
          {task.subtasks.map((subtask) => (
            <SubtaskCard
              key={subtask.id}
              subtask={subtask}
              status={statusOf(subtask.id)}
              onCycle={() => cycle(subtask.id)}
              isExpanded={expanded.has(subtask.id)}
              onToggleExpand={() => toggleExpand(subtask.id)}
              solutionHref={SOLUTION_ROUTES[`${task.code}:${subtask.code}`]}
            />
          ))}
        </ul>
      </article>
    </li>
  );
}

/* ------------------------------------------------------------------ */
/* Subtask card                                                        */
/* ------------------------------------------------------------------ */

interface SubtaskCardProps {
  subtask: RoadmapSubtask;
  status: Status;
  onCycle: () => void;
  isExpanded: boolean;
  onToggleExpand: () => void;
  /** When set, the eye icon links to this subtask's solution page. */
  solutionHref?: string;
}

function SubtaskCard({
  subtask,
  status,
  onCycle,
  isExpanded,
  onToggleExpand,
  solutionHref,
}: SubtaskCardProps) {
  const hasTopics = subtask.groups.length > 0;
  const done = status === "done";
  const wip = status === "in-progress";

  const cardStyle =
    done
      ? { backgroundColor: DONE.soft, borderColor: DONE.border }
      : wip
        ? {
            backgroundColor: "var(--color-accent-soft)",
            borderColor: "color-mix(in srgb, var(--color-accent) 35%, #fff)",
          }
        : {
            backgroundColor: "var(--color-canvas)",
            borderColor: "var(--color-border)",
          };

  return (
    <li
      className="rounded-xl border transition-colors duration-200"
      style={cardStyle}
    >
      <div className="flex items-center gap-3 p-3 sm:p-3.5">
        <StatusToggle status={status} onCycle={onCycle} />

        {/* Code chip */}
        <span className="hidden shrink-0 items-center rounded-md bg-[var(--color-surface)] px-2 py-1 font-mono text-[0.7rem] font-bold text-[var(--color-muted)] shadow-sm sm:inline-flex">
          {subtask.code}
        </span>

        {/* Title, with the topic count below it; chevron sits on the right. */}
        <button
          type="button"
          onClick={hasTopics ? onToggleExpand : undefined}
          aria-expanded={hasTopics ? isExpanded : undefined}
          className={`flex min-w-0 flex-1 items-center gap-2 text-left ${
            hasTopics ? "cursor-pointer" : "cursor-default"
          }`}
        >
          <span className="min-w-0 flex-1">
            <span
              className={`block text-[0.92rem] font-semibold leading-snug ${
                done
                  ? "text-[var(--color-muted)] line-through decoration-[#9cc79c]"
                  : "text-[var(--color-ink)]"
              }`}
            >
              {subtask.title}
            </span>
            {hasTopics && (
              <span className="mt-1 inline-flex items-center rounded-full bg-[var(--color-surface)] px-2 py-0.5 text-[0.68rem] font-semibold text-[var(--color-muted)] shadow-sm">
                {subtask.topicCount} topics
              </span>
            )}
          </span>
          {hasTopics && (
            <ChevronDownIcon
              className={`h-4 w-4 shrink-0 text-[var(--color-muted)] transition-transform duration-200 ${
                isExpanded ? "rotate-180" : ""
              }`}
            />
          )}
        </button>

        {/* View solution — links to the solution page once one exists. */}
        {solutionHref ? (
          <Link
            to={solutionHref}
            title="View solution"
            aria-label="View solution"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)] shadow-sm transition-colors hover:border-[var(--color-accent)] hover:bg-[var(--color-accent-soft)] hover:text-[var(--color-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
          >
            <EyeIcon className="h-4 w-4" />
          </Link>
        ) : (
          <button
            type="button"
            title="View solution (coming soon)"
            aria-label="View solution (coming soon)"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)] opacity-60 shadow-sm transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] hover:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
          >
            <EyeIcon className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Expanded topic groups */}
      {hasTopics && isExpanded && (
        <div className="border-t border-[var(--color-border)]/70 px-3 pb-4 pt-3 sm:px-4">
          <div className="flex flex-col gap-4">
            {subtask.groups.map((group, gi) => (
              <div key={gi}>
                {group.title && (
                  <p className="mb-2 text-[0.7rem] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                    {group.title}
                  </p>
                )}
                <div className="flex flex-wrap gap-1.5">
                  {group.topics.map((topic, ti) => (
                    <span
                      key={ti}
                      className="inline-flex items-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-[0.8rem] font-medium text-[var(--color-ink)]"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </li>
  );
}

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */

/** Clickable status dot: empty → accent dot → green check. */
function StatusToggle({
  status,
  onCycle,
}: {
  status: Status;
  onCycle: () => void;
}) {
  const label = { planned: "Planned", "in-progress": "In progress", done: "Done" }[
    status
  ];
  return (
    <button
      type="button"
      onClick={onCycle}
      title={`${label} — click to change`}
      aria-label={`Status: ${label}. Click to change.`}
      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-transform duration-150 hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
    >
      {status === "done" ? (
        <span
          className="flex h-full w-full items-center justify-center rounded-full text-white"
          style={{ backgroundColor: DONE.ring }}
        >
          <CheckIcon className="h-3.5 w-3.5" />
        </span>
      ) : status === "in-progress" ? (
        <span className="flex h-full w-full items-center justify-center rounded-full border-2 border-[var(--color-accent)]">
          <span className="h-2 w-2 rounded-full bg-[var(--color-accent)]" />
        </span>
      ) : (
        <span className="h-full w-full rounded-full border-2 border-[var(--color-border)] bg-[var(--color-surface)]" />
      )}
    </button>
  );
}

function LegendDot({ status, label }: { status: Status; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      {status === "done" ? (
        <span
          className="h-3 w-3 rounded-full"
          style={{ backgroundColor: DONE.ring }}
        />
      ) : status === "in-progress" ? (
        <span className="flex h-3 w-3 items-center justify-center rounded-full border-[1.5px] border-[var(--color-accent)]">
          <span className="h-1 w-1 rounded-full bg-[var(--color-accent)]" />
        </span>
      ) : (
        <span className="h-3 w-3 rounded-full border-[1.5px] border-[var(--color-border)] bg-[var(--color-surface)]" />
      )}
      {label}
    </span>
  );
}

function StatTile({
  icon,
  label,
  value,
  accent,
}: {
  icon: ReactNode;
  label: string;
  value: string | number;
  accent?: "done";
}) {
  return (
    <div className="flex items-center gap-3 border-r border-[var(--color-border)] px-5 py-4 last:border-r-0 [&:nth-child(2)]:border-r-0 sm:[&:nth-child(2)]:border-r">
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
        style={
          accent === "done"
            ? { backgroundColor: DONE.soft, color: DONE.text }
            : {
                backgroundColor: "var(--color-accent-soft)",
                color: "var(--color-accent)",
              }
        }
      >
        {icon}
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-xl font-bold text-[var(--color-ink)]">
          {value}
        </span>
        <span className="text-xs font-medium text-[var(--color-muted)]">
          {label}
        </span>
      </span>
    </div>
  );
}

/** Two-arc SVG ring: green = done, coral = in-progress, over a track. */
function ProgressRing({
  percent,
  done,
  wip,
  total,
}: {
  percent: number;
  done: number;
  wip: number;
  total: number;
}) {
  const R = 44;
  const C = 2 * Math.PI * R;
  const doneLen = total ? (done / total) * C : 0;
  const wipLen = total ? (wip / total) * C : 0;

  return (
    <div className="relative mx-auto flex h-40 w-40 shrink-0 items-center justify-center">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle
          cx="50"
          cy="50"
          r={R}
          fill="none"
          stroke="var(--color-border)"
          strokeWidth="9"
        />
        {wip > 0 && (
          <circle
            cx="50"
            cy="50"
            r={R}
            fill="none"
            stroke="var(--color-accent)"
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={`${wipLen} ${C - wipLen}`}
            strokeDashoffset={-doneLen}
            className="transition-all duration-500"
          />
        )}
        {done > 0 && (
          <circle
            cx="50"
            cy="50"
            r={R}
            fill="none"
            stroke={DONE.ring}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={`${doneLen} ${C - doneLen}`}
            className="transition-all duration-500"
          />
        )}
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-3xl font-bold text-[var(--color-ink)]">
          {percent}%
        </span>
        <span className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-[var(--color-muted)]">
          Complete
        </span>
      </div>
    </div>
  );
}
