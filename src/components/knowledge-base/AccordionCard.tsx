import { useState, type ReactNode } from "react";
import { ChevronDownIcon } from "@/components/icons";

interface AccordionCardProps {
  /** Badge shown on the left of the summary (e.g. section number). */
  number: ReactNode;
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
}

/** A single collapsible card. Shared by every knowledge-base page. */
export default function AccordionCard({
  number,
  title,
  defaultOpen = false,
  children,
}: AccordionCardProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <details
      className="kb-acc"
      open={isOpen}
      onToggle={(event) => setIsOpen(event.currentTarget.open)}
    >
      <summary className="kb-acc__summary">
        <span className="kb-acc__num">{number}</span>
        <span className="kb-acc__title">{title}</span>
        <ChevronDownIcon className="kb-acc__chevron" />
      </summary>
      <div className="kb-acc__body">{children}</div>
    </details>
  );
}
