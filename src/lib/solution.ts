/**
 * Parser for a task-solution Markdown file (src/Task/TaskN/taskN.M.md).
 *
 * The format is intentionally simple so solutions can be pasted as plain
 * Markdown:  `#` document title, an optional `Epic:` line, `##` sections, `###`
 * subsections, and `-` bullet lists. Everything else is treated as a paragraph.
 * The structured output drives the bespoke SolutionView layout.
 */

export interface SolutionSubSection {
  title: string;
  items: string[];
  paragraphs: string[];
}

export interface SolutionTable {
  headers: string[];
  rows: string[][];
}

export interface SolutionSection {
  title: string;
  paragraphs: string[];
  items: string[];
  subsections: SolutionSubSection[];
  /** Present when the section contains a Markdown pipe table. */
  table?: SolutionTable;
}

export interface SolutionDoc {
  title: string;
  epic?: string;
  sections: SolutionSection[];
}

const HEADING1 = /^#\s+(.+)$/;
const HEADING2 = /^##\s+(.+)$/;
const HEADING3 = /^###\s+(.+)$/;
const BULLET = /^[-*]\s+(.+)$/;
const EPIC = /^Epic\s*:\s*(.+)$/i;
const TABLE_ROW = /^\|(.*)\|$/;

/** Strip light Markdown emphasis so plain text renders cleanly. */
function clean(s: string): string {
  return s.replace(/\*\*(.+?)\*\*/g, "$1").replace(/`(.+?)`/g, "$1").trim();
}

export function parseSolution(raw: string): SolutionDoc {
  // Drop HTML comment blocks (e.g. the paste placeholder).
  const cleaned = raw.replace(/<!--[\s\S]*?-->/g, "");
  const lines = cleaned.split("\n");

  const doc: SolutionDoc = { title: "", sections: [] };
  let section: SolutionSection | null = null;
  let sub: SolutionSubSection | null = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    let m: RegExpMatchArray | null;

    if ((m = line.match(HEADING1))) {
      doc.title = clean(m[1]);
      continue;
    }
    if ((m = line.match(HEADING2))) {
      section = { title: clean(m[1]), paragraphs: [], items: [], subsections: [] };
      doc.sections.push(section);
      sub = null;
      continue;
    }
    if ((m = line.match(HEADING3)) && section) {
      sub = { title: clean(m[1]), items: [], paragraphs: [] };
      section.subsections.push(sub);
      continue;
    }
    if ((m = line.match(TABLE_ROW)) && section) {
      const cells = m[1].split("|").map((c) => clean(c));
      // Skip the header/body separator row (e.g. | --- | --- |).
      if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
      if (!section.table) section.table = { headers: cells, rows: [] };
      else section.table.rows.push(cells);
      continue;
    }
    if (!section && (m = line.match(EPIC))) {
      doc.epic = clean(m[1]);
      continue;
    }
    if ((m = line.match(BULLET))) {
      const text = clean(m[1]);
      if (sub) sub.items.push(text);
      else if (section) section.items.push(text);
      continue;
    }

    // Anything else is a paragraph, attached to the open subsection/section.
    if (sub) sub.paragraphs.push(clean(line));
    else if (section) section.paragraphs.push(clean(line));
  }

  return doc;
}
