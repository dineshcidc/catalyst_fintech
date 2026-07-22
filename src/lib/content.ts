import { marked } from "marked";
import { ROUTES } from "@/constants/routes";
// Bundled at build time as raw strings (Vite `?raw` import), so no Node
// filesystem access is needed in the browser.
import page1Content from "@/content/Page1.md?raw";
import page2Content from "@/content/Page2.md?raw";
import page3Content from "@/content/Page3.md?raw";

marked.setOptions({ gfm: true, breaks: false });

/** Supported content languages. */
export type Language = "en" | "ta";

export interface PageMeta {
  page: number;
  slug: string;
  title: string;
}

/** Navigation metadata for every knowledge-base page. */
export const PAGES: PageMeta[] = [
  { page: 1, slug: ROUTES.page1, title: "Fintech Knowledge Base — Purpose" },
  { page: 2, slug: ROUTES.page2, title: "Fintech Knowledge Base — Execution Plan" },
  { page: 3, slug: ROUTES.page3, title: "Fintech Knowledge Base — Task Roadmap" },
];

export interface KbSection {
  /** Section heading (e.g. "1. What is Fintech?"). */
  title: string;
  /** Rendered HTML for the section body. */
  html: string;
}

const NUM_RE = /^\d+\.\s+/;
const EMOJI_LEAD = /^[\u{1F000}-\u{1FAFF}\u{2190}-\u{21FF}\u{2600}-\u{27BF}]/u;

/** Short, label-like line that reads as a bullet rather than a sentence. */
function isShortItem(l: string): boolean {
  return (
    l.length > 0 &&
    l.length <= 34 &&
    !/[.!?]$/.test(l) &&
    !NUM_RE.test(l) &&
    !EMOJI_LEAD.test(l)
  );
}

/** A short line with no sentence punctuation → treat as a sub-heading. */
function isSubHeading(l: string): boolean {
  if (l.length > 50) return false;
  if (NUM_RE.test(l)) return false;
  if (l.includes("=")) return false;
  if (EMOJI_LEAD.test(l)) return false;
  if (/[:?]$/.test(l)) return true;
  return !/[.!,;]$/.test(l);
}

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function flowHtml(nodes: string[]): string {
  const LIMIT = 5;
  const shown = nodes.slice(0, LIMIT);
  const items = shown
    .map((n) => `<li class="kb-flow__node">${esc(n)}</li>`)
    .join("");
  const more =
    nodes.length > LIMIT
      ? `<li class="kb-flow__more">+${nodes.length - LIMIT} more sections</li>`
      : "";
  return `<div class="kb-flow-wrap"><ul class="kb-flow">${items}${more}</ul></div>`;
}

function calloutHtml(text: string): string {
  return `<p class="kb-callout">${esc(text)}</p>`;
}

function statementHtml(label: string, quote: string): string {
  const q = quote.replace(/^["“]|["”]$/g, "").trim();
  return (
    `<div class="kb-statement">` +
    `<span class="kb-statement__label">${esc(label)}</span>` +
    `<p class="kb-statement__quote">${esc(q)}</p>` +
    `</div>`
  );
}

/** Emit a single line as a heading, callout, sub-heading, or paragraph. */
function emitLine(out: string[], l: string): void {
  if (NUM_RE.test(l)) out.push("", `## ${l}`, "");
  else if (l.startsWith("👉")) out.push("", calloutHtml(l), "");
  else if (isSubHeading(l)) out.push("", `### ${l}`, "");
  else out.push(l, "");
}

/**
 * Turn loosely-structured plain text into clean Markdown/HTML:
 *  - "N. Heading" lines become section headings
 *  - "A ↓ B ↓ C" chains become a vertical flow diagram
 *  - 👉 lines become highlighted callouts
 *  - short label lines become sub-headings; colon-led or short runs become lists
 *  - a leading document title (shown in the page header) is dropped
 */
function formatToMarkdown(text: string): string {
  const rawLines = text.split("\n");

  // Drop a leading title line if the doc has numbered sections.
  if (rawLines.some((l) => NUM_RE.test(l.trim()))) {
    for (let k = 0; k < rawLines.length; k++) {
      const t = rawLines[k].trim();
      if (t === "") continue;
      if (!NUM_RE.test(t) && isSubHeading(t)) rawLines.splice(0, k + 1);
      break;
    }
  }

  const blocks = rawLines
    .join("\n")
    .split(/\n\s*\n/)
    .map((b) => b.replace(/\s+$/g, ""))
    .filter((b) => b.trim() !== "");

  const out: string[] = [];
  let prevColon = false;
  let i = 0;

  while (i < blocks.length) {
    // Flow diagram: current block ends with a node, next block is a bare arrow.
    if (i + 1 < blocks.length && blocks[i + 1].trim() === "↓") {
      const curLines = blocks[i]
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      // Any leading lines before the flow node render normally.
      for (const l of curLines.slice(0, -1)) emitLine(out, l);
      const nodes: string[] = [curLines[curLines.length - 1]];
      i++;
      while (i < blocks.length && blocks[i].trim() === "↓") {
        i++;
        if (i < blocks.length) {
          nodes.push(blocks[i].split("\n")[0].trim());
          i++;
        }
      }
      out.push("", flowHtml(nodes), "");
      prevColon = false;
      continue;
    }

    if (blocks[i].trim() === "↓") {
      i++;
      continue;
    }

    // Final Purpose Statement → highlighted statement card
    if (/^final purpose statement$/i.test(blocks[i].trim())) {
      const next = i + 1 < blocks.length ? blocks[i + 1].trim() : "";
      out.push("", statementHtml("Final Purpose Statement", next), "");
      i += next ? 2 : 1;
      prevColon = false;
      continue;
    }

    const lines = blocks[i]
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    const isColonList =
      lines.length > 1 && prevColon && lines.every((l) => !NUM_RE.test(l));
    const isSelfList = lines.length >= 3 && lines.every(isShortItem);

    if (isColonList) {
      for (const l of lines) out.push(`- ${l}`);
      out.push("");
    } else if (isSelfList) {
      // A short run; if the first line looks like a label, use it as a heading.
      if (isSubHeading(lines[0]) && lines.length >= 4) {
        out.push("", `### ${lines[0]}`, "");
        for (const l of lines.slice(1)) out.push(`- ${l}`);
      } else {
        for (const l of lines) out.push(`- ${l}`);
      }
      out.push("");
    } else {
      for (const l of lines) emitLine(out, l);
    }

    prevColon = lines[lines.length - 1].endsWith(":");
    i++;
  }

  return out.join("\n");
}

function splitLanguages(text: string): { english: string; tamil: string } {
  const enIdx = text.search(/^\s*English\s*:/im);
  if (enIdx === -1) {
    return {
      english: text.replace(/^\s*Tamil\s*:\s*/i, "").trim(),
      tamil: "",
    };
  }
  return {
    tamil: text
      .slice(0, enIdx)
      .replace(/^\s*Tamil\s*:\s*/i, "")
      .trim(),
    english: text
      .slice(enIdx)
      .replace(/^\s*English\s*:\s*/i, "")
      .trim(),
  };
}

/** Drop editorial asides we don't want in the published content. */
function cleanAsides(text: string): string {
  return text.replace(/^[ \t]*As Prem Sir mentioned,?[ \t]*$/gim, "");
}

/** Split formatted Markdown into sections keyed by "## " headings. */
function splitSections(md: string): KbSection[] {
  const lines = md.split("\n");
  const preamble: string[] = [];
  const sections: { title: string; body: string[] }[] = [];
  let current: { title: string; body: string[] } | null = null;

  for (const line of lines) {
    const m = line.match(/^##\s+(.*)$/);
    if (m) {
      current = { title: m[1].trim(), body: [] };
      sections.push(current);
    } else if (current) {
      current.body.push(line);
    } else {
      preamble.push(line);
    }
  }

  const result: KbSection[] = [];
  if (preamble.join("").trim()) {
    result.push({
      title: "",
      html: marked.parse(preamble.join("\n")) as string,
    });
  }
  for (const s of sections) {
    result.push({
      title: s.title,
      html: marked.parse(s.body.join("\n")) as string,
    });
  }
  return result;
}

/**
 * The loose-text knowledge-base pages, in order (index 0 = Page 1). Each lives
 * in its own src/content/PageN.md file and is cleaned of editorial asides.
 */
function getPageParts(): string[] {
  return [page1Content].map((p) => cleanAsides(p).trim());
}

/** Return a page's content broken into collapsible sections. */
export function getPageSections(
  pageIndex: number,
  lang: Language = "en",
): KbSection[] {
  const part = getPageParts()[pageIndex];
  if (!part) return [];
  const { english, tamil } = splitLanguages(part);
  const text = lang === "ta" ? tamil : english;
  return splitSections(formatToMarkdown(text));
}

/** One step of the execution plan (Page 2). */
export interface ExecutionStep {
  title: string;
  /** What is done in this step. */
  actions: string[];
  /** Deliverables, each keeping its leading emoji (e.g. "✅ KB Scope"). */
  outputs: string[];
  /** True when the step should render the standard-template image. */
  hasImage: boolean;
}

/** The full execution plan, parsed from Page2.md. */
export interface ExecutionPlan {
  subtitle: string;
  intro: string;
  steps: ExecutionStep[];
  /** Ordered stages of the end-to-end pipeline. */
  flow: string[];
}

/**
 * Parse the standalone Page2.md into a structured execution plan. The file uses
 * simple labels (Title / Subtitle / Step N — … / Output: / Bottom Flow Diagram)
 * rather than the loose-text format of the other pages.
 */
export function getExecutionPlan(): ExecutionPlan {
  const lines = page2Content.split("\n").map((l) => l.trim());

  let subtitle = "";
  let intro = "";
  const steps: ExecutionStep[] = [];
  const flow: string[] = [];

  type Mode = "none" | "title" | "subtitle" | "actions" | "outputs" | "flow";
  let mode: Mode = "none";
  let current: ExecutionStep | null = null;

  for (const line of lines) {
    if (!line || /^PAGE\s*\d+$/i.test(line)) continue;

    // Section labels
    if (line === "Title") {
      mode = "title";
      continue;
    }
    if (line === "Subtitle") {
      mode = "subtitle";
      continue;
    }
    if (/^Output\s*:?$/i.test(line)) {
      mode = "outputs";
      continue;
    }
    if (/^Bottom Flow Diagram/i.test(line)) {
      mode = "flow";
      continue;
    }

    // "Step N — Title" starts a new step
    const step = line.match(/^Step\s*\d+\s*[—-]\s*(.+)$/i);
    if (step) {
      current = {
        title: step[1].trim(),
        actions: [],
        outputs: [],
        hasImage: false,
      };
      steps.push(current);
      mode = "actions";
      continue;
    }

    // An HTML comment flags the template image for the current step
    if (line.startsWith("<!--")) {
      if (current) current.hasImage = true;
      continue;
    }

    switch (mode) {
      case "title":
        mode = "none"; // title comes from PAGES; skip the value line
        break;
      case "subtitle":
        subtitle = line;
        mode = "none";
        break;
      case "flow":
        if (line !== "↓") flow.push(line);
        break;
      case "outputs":
        current?.outputs.push(line);
        break;
      case "actions":
        current?.actions.push(line);
        break;
      default:
        // The lead question before the first step becomes the intro heading.
        if (!current && !intro && line.endsWith("?")) intro = line;
    }
  }

  return { subtitle, intro, steps, flow };
}

/* ------------------------------------------------------------------ */
/* Page 4 — Task Roadmap                                               */
/* ------------------------------------------------------------------ */

/** A labelled cluster of topics beneath a subtask (e.g. "Payments & …"). */
export interface RoadmapTopicGroup {
  /** Group heading; empty when topics sit directly under the subtask. */
  title: string;
  topics: string[];
}

/** A single subtask (e.g. "1.2 — Research compliance frameworks"). */
export interface RoadmapSubtask {
  /** Stable, unique id used as the progress-tracking key. */
  id: string;
  /** Source code, e.g. "1.2". Not unique across tasks. */
  code: string;
  title: string;
  groups: RoadmapTopicGroup[];
  /** Total topics across all groups. */
  topicCount: number;
}

/** A top-level task / milestone (e.g. "Task 2 — Content Research"). */
export interface RoadmapTask {
  code: string;
  title: string;
  subtasks: RoadmapSubtask[];
}

/** The full project roadmap parsed from Page3.md. */
export interface TaskRoadmap {
  epic: string;
  tasks: RoadmapTask[];
  totals: { tasks: number; subtasks: number; topics: number };
}

const EPIC_RE = /^EPIC\s*:\s*(.+)$/i;
const TASK_RE = /^TASK\s+(\d+)\s*:\s*(.+)$/i;
const SUBTASK_RE = /^(\d+\.\d+)\s*[-:]\s*(.+)$/;
const TOPIC_RE = /^[-*]\s+(.+)$/;

/**
 * Parse Page3.md into a structured roadmap. The file nests loosely:
 *   EPIC: … → TASK N: … → "N.M - subtask" → optional group heading → "- topic".
 * Lines that match none of those, while a subtask is open, are treated as a
 * topic-group heading; bullet lines attach to the current (or an implicit) group.
 */
export function getTaskRoadmap(): TaskRoadmap {
  const lines = page3Content.split("\n");

  let epic = "";
  const tasks: RoadmapTask[] = [];
  let task: RoadmapTask | null = null;
  let subtask: RoadmapSubtask | null = null;
  let group: RoadmapTopicGroup | null = null;
  let subId = 0;

  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith("<!--")) continue;

    const epicM = line.match(EPIC_RE);
    if (epicM) {
      epic = epicM[1].trim();
      continue;
    }

    const taskM = line.match(TASK_RE);
    if (taskM) {
      task = { code: taskM[1], title: taskM[2].trim(), subtasks: [] };
      tasks.push(task);
      subtask = null;
      group = null;
      continue;
    }

    const subM = line.match(SUBTASK_RE);
    if (subM && task) {
      subtask = {
        id: `s${++subId}`,
        code: subM[1],
        title: subM[2].trim(),
        groups: [],
        topicCount: 0,
      };
      task.subtasks.push(subtask);
      group = null;
      continue;
    }

    const topM = line.match(TOPIC_RE);
    if (topM && subtask) {
      if (!group) {
        group = { title: "", topics: [] };
        subtask.groups.push(group);
      }
      group.topics.push(topM[1].trim());
      subtask.topicCount++;
      continue;
    }

    // Anything else, while a subtask is open, is a topic-group heading.
    if (subtask) {
      group = { title: line, topics: [] };
      subtask.groups.push(group);
    }
  }

  const totals = tasks.reduce(
    (acc, t) => {
      acc.subtasks += t.subtasks.length;
      for (const s of t.subtasks) acc.topics += s.topicCount;
      return acc;
    },
    { tasks: tasks.length, subtasks: 0, topics: 0 },
  );

  return { epic, tasks, totals };
}
