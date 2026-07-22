import { useMemo } from "react";
import DocLayout from "@/layouts/DocLayout";
import KbReader from "@/components/knowledge-base/KbReader";
import SolutionView from "@/components/task/SolutionView";
import { parseSolution } from "@/lib/solution";
import { ROUTES } from "@/constants/routes";
import solutionRaw from "./task1.2.md?raw";

/** Task 1.2 — Identify target audience & use cases. Opened from the roadmap. */
export default function Task12() {
  const doc = useMemo(() => parseSolution(solutionRaw), []);

  return (
    <DocLayout title={`Task 1.2 — ${doc.title || "Solution"} — Catalyst`}>
      <KbReader
        currentPage={3}
        pageTitle={doc.title || "Identify target audience & use cases"}
        eyebrow="Task 1.2 · Solution"
        backTo={ROUTES.page3}
        backLabel="Back"
      >
        <SolutionView doc={doc} />
      </KbReader>
    </DocLayout>
  );
}
