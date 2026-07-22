import { useMemo } from "react";
import DocLayout from "@/layouts/DocLayout";
import KbReader from "@/components/knowledge-base/KbReader";
import { getPageSections, PAGES } from "@/lib/content";

const PAGE_INDEX = 0;

export default function Page1() {
  const sectionsEn = useMemo(() => getPageSections(PAGE_INDEX, "en"), []);
  const pageTitle = PAGES[PAGE_INDEX].title;

  return (
    <DocLayout title={`${pageTitle} — Catalyst`}>
      <KbReader
        currentPage={1}
        pageTitle={pageTitle}
        eyebrow="Knowledge Base · Why & What"
        sectionsEn={sectionsEn}
        aiMockSection={4}
      />
    </DocLayout>
  );
}
