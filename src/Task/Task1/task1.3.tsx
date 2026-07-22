import { useMemo } from "react";
import DocLayout from "@/layouts/DocLayout";
import KbReader from "@/components/knowledge-base/KbReader";
import SolutionView from "@/components/task/SolutionView";
import { parseSolution } from "@/lib/solution";
import { ROUTES } from "@/constants/routes";
import templateImage from "@/assets/Template.png";
import solutionRaw from "./task1.3.md?raw";

/** Task 1.3 — Define KB structure / page template. Opened from the roadmap. */
export default function Task13() {
  const doc = useMemo(() => parseSolution(solutionRaw), []);

  return (
    <DocLayout title={`Task 1.3 — ${doc.title || "Solution"} — Catalyst`}>
      <KbReader
        currentPage={3}
        pageTitle={doc.title || "Define KB structure / page template"}
        eyebrow="Task 1.3 · Solution"
        backTo={ROUTES.page3}
        backLabel="Back"
      >
        <SolutionView
          doc={doc}
          image={{
            src: templateImage,
            alt: "Standard Knowledge Base Page Template",
            caption: "Standard Knowledge Base Page Template — used for every topic",
          }}
          imagePosition="bottom"
        />
      </KbReader>
    </DocLayout>
  );
}
