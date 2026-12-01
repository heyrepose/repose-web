"use client";

import { X } from "lucide-react";
import { filterChips, type FilterState } from "@/lib/filters";

type Props = {
  filters: FilterState;
  onChange: (next: FilterState) => void;
  /** Omit where the page already has its own "clear all". */
  onClear?: () => void;
  categoryName?: (slug: string) => string;
};

/** The active filters, each removable with one tap. */
export function FilterChips({
  filters,
  onChange,
  onClear,
  categoryName,
}: Props) {
  const chips = filterChips(filters, categoryName);
  if (!chips.length) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <button
          key={chip.id}
          type="button"
          aria-label={`Remove filter: ${chip.label}`}
          onClick={() => onChange(chip.without)}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-pill bg-accent-soft px-3 py-1.5 text-xs font-medium text-primary"
        >
          {chip.label}
          <X className="h-3 w-3" aria-hidden />
        </button>
      ))}
      {onClear && chips.length > 1 ? (
        <button
          type="button"
          onClick={onClear}
          className="min-h-[44px] px-2 text-xs font-bold text-primary underline-offset-2 hover:underline"
        >
          Clear filters
        </button>
      ) : null}
    </div>
  );
}
