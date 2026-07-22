import { useMemo } from "react";
import DocLayout from "@/layouts/DocLayout";
import KbReader from "@/components/knowledge-base/KbReader";
import SolutionView from "@/components/task/SolutionView";
import { parseSolution } from "@/lib/solution";
import { ROUTES } from "@/constants/routes";
import solutionRaw from "./task1.1.md?raw";

/** Task 1.1 — Define KB scope & taxonomy. Solution view opened from the roadmap. */
export default function Task11() {
  const doc = useMemo(() => parseSolution(solutionRaw), []);

  return (
    <DocLayout title={`Task 1.1 — ${doc.title} — Catalyst`}>
      <KbReader
        currentPage={3}
        pageTitle={doc.title}
        eyebrow="Task 1.1 · Solution"
        backTo={ROUTES.page3}
        backLabel="Back"
      >
        <SolutionView doc={doc} />
      </KbReader>
    </DocLayout>
  );
}
