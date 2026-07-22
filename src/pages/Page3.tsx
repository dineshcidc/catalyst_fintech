import { useMemo } from "react";
import DocLayout from "@/layouts/DocLayout";
import KbReader from "@/components/knowledge-base/KbReader";
import TaskRoadmap from "@/components/knowledge-base/TaskRoadmap";
import { getTaskRoadmap, PAGES } from "@/lib/content";

const PAGE_INDEX = 2;

export default function Page3() {
  const roadmap = useMemo(() => getTaskRoadmap(), []);
  const pageTitle = PAGES[PAGE_INDEX].title;

  return (
    <DocLayout title={`${pageTitle} — Catalyst`}>
      <KbReader
        currentPage={3}
        pageTitle={pageTitle}
        eyebrow="Knowledge Base · Roadmap"
      >
        <TaskRoadmap roadmap={roadmap} />
      </KbReader>
    </DocLayout>
  );
}
