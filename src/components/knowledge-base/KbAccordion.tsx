import type { KbSection } from "@/lib/content";
import AccordionCard from "./AccordionCard";
import AiChatMock from "./AiChatMock";

interface KbAccordionProps {
  sections: KbSection[];
  /** Section number (e.g. 4) into which the AI chat mock is injected. */
  aiMockSection?: number;
}

/** Split a section title like "1. What is Fintech?" into its number + label. */
function parseTitle(title: string, fallbackIndex: number) {
  const match = title.match(/^(\d+)\.\s*(.*)$/);
  return {
    number: match ? match[1] : String(fallbackIndex + 1),
    label: match ? match[2] : title,
  };
}

/**
 * Accordion of section cards rendered from parsed Markdown. The first card is
 * open by default. Pass `aiMockSection` to inject the demo AI chat into that
 * section number.
 */
export default function KbAccordion({ sections, aiMockSection }: KbAccordionProps) {
  return (
    <div className="flex flex-col gap-3.5">
      {sections.map((section, index) => {
        const { number, label } = parseTitle(section.title, index);
        const showAiMock =
          aiMockSection !== undefined && number === String(aiMockSection);

        return (
          <AccordionCard
            key={section.title || index}
            number={number}
            title={label}
            defaultOpen={index === 0}
          >
            <div
              className="doc-content"
              dangerouslySetInnerHTML={{ __html: section.html }}
            />
            {showAiMock && <AiChatMock />}
          </AccordionCard>
        );
      })}
    </div>
  );
}
