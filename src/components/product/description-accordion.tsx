"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  description?: string | null;
  condition: string;
};

export function DescriptionAccordion({ description, condition }: Props) {
  const [isOpen, setIsOpen] = useState(true);

  // Consider it has flaws if it's Good or Satisfactory
  const hasFlaws = condition === "GOOD" || condition === "SATISFACTORY";

  if (!description && !hasFlaws) return null;

  return (
    <div className="mt-6 border-t border-card-border pt-4">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="flex min-h-[44px] w-full items-center justify-between py-2 text-left transition-opacity hover:opacity-80 focus:outline-none"
      >
        <h3 className="text-sm font-semibold uppercase tracking-wider text-text">
          Description
        </h3>
        <ChevronDown
          className={cn(
            "h-5 w-5 text-muted transition-transform duration-200",
            isOpen && "rotate-180",
          )}
        />
      </button>

      <div
        className={cn(
          "overflow-hidden transition-all duration-300 ease-in-out",
          isOpen ? "max-h-[1000px] opacity-100 mt-4" : "max-h-0 opacity-0 mt-0",
        )}
      >
        {description ? (
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-text">
            {description}
          </p>
        ) : null}

        {hasFlaws && (
          <p className="mt-4 rounded-card border border-card-border bg-bg p-4 text-sm text-text">
            This item is listed as {condition.replace(/_/g, " ").toLowerCase()},
            so expect signs of wear. Check the photos closely or message the
            seller before buying.
          </p>
        )}
      </div>
    </div>
  );
}
