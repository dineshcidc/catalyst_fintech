import { useMemo } from "react";
import DocLayout from "@/layouts/DocLayout";
import KbReader from "@/components/knowledge-base/KbReader";
import ExecutionPlan from "@/components/knowledge-base/ExecutionPlan";
import { getExecutionPlan, PAGES } from "@/lib/content";

const PAGE_INDEX = 1;

export default function Page2() {
  const plan = useMemo(() => getExecutionPlan(), []);
  const pageTitle = PAGES[PAGE_INDEX].title;

  return (
    <DocLayout title={`${pageTitle} — Catalyst`}>
      <KbReader
        currentPage={2}
        pageTitle={pageTitle}
        eyebrow="Knowledge Base · Execution Plan"
      >
        <ExecutionPlan plan={plan} />
      </KbReader>
    </DocLayout>
  );
}
