"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { FilterSections } from "@/components/filters/filter-sections";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { apiFetchWithMeta } from "@/lib/api-client";
import { searchParamsFor, type FilterState } from "@/lib/filters";
import { useSearchFacets } from "@/lib/use-search-facets";

export type { FilterState };

type Props = {
  open: boolean;
  onClose: () => void;
  value: FilterState;
  onApply: (next: FilterState) => void;
  categories?: Array<{ slug: string; name: string }>;
  /** Search words, so option counts match the results behind the sheet. */
  q?: string;
  /** When true, category chips are hidden (e.g. category page). */
  lockCategory?: boolean;
};

/** Filters in a sheet. Nothing changes until the visitor confirms. */
export function FilterDrawer({
  open,
  onClose,
  value,
  onApply,
  categories,
  q,
  lockCategory = false,
}: Props) {
  const [draft, setDraft] = useState<FilterState>(value);

  // Start from the applied filters each time the sheet opens.
  useEffect(() => {
    if (open) setDraft(value);
  }, [open, value]);

  const { data: facets } = useSearchFacets({
    q,
    category: draft.category,
    enabled: open,
  });

  const countQuery = searchParamsFor(draft, { q, limit: "1" }).toString();
  const { data: count } = useQuery({
    queryKey: ["search-count", countQuery],
    queryFn: async () => {
      const res = await apiFetchWithMeta<unknown[]>(`/search?${countQuery}`, {
        skipAuth: true,
      });
      return Number(res.meta?.resultCount ?? 0);
    },
    enabled: open,
    staleTime: 60_000,
  });

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Filters"
      footer={
        <div className="flex gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() =>
              setDraft(lockCategory ? { category: value.category } : {})
            }
          >
            Reset
          </Button>
          <Button
            className="flex-[2]"
            onClick={() => {
              onApply(draft);
              onClose();
            }}
          >
            {count === undefined
              ? "Apply"
              : `Show ${count} ${count === 1 ? "piece" : "pieces"}`}
          </Button>
        </div>
      }
    >
      <FilterSections
        value={draft}
        onChange={setDraft}
        facets={facets}
        categories={categories}
        lockCategory={lockCategory}
      />
    </Sheet>
  );
}
