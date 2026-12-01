"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import type { ListingCondition } from "@repose/api-types";
import { CONDITION_BADGE, type ListingConditionKey } from "@repose/ui";
import { Sheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetchWithMeta } from "@/lib/api-client";
import {
  searchParamsFor,
  splitList,
  toggleInList,
  type FilterState,
} from "@/lib/filters";
import { cn } from "@/lib/utils";

export type { FilterState };

type FacetBucket = { value: string; count: number };
type Facets = {
  brand?: FacetBucket[];
  size?: FacetBucket[];
  condition?: FacetBucket[];
};

type Props = {
  open: boolean;
  onClose: () => void;
  value: FilterState;
  onApply: (next: FilterState) => void;
  categories?: Array<{ slug: string; name: string }>;
  /** Search words, so option counts match the results behind the drawer. */
  q?: string;
  /** When true, category chips are locked (e.g. category page). */
  lockCategory?: boolean;
};

const CONDITIONS = Object.keys(CONDITION_BADGE) as ListingCondition[];

const FALLBACK_SIZES = [
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "One size",
  "36",
  "37",
  "38",
  "39",
  "40",
  "41",
  "42",
  "48",
];

function Pill({
  active,
  onClick,
  children,
  count,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  count?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex min-h-[44px] items-center gap-1.5 rounded-pill px-3 py-2 text-sm font-medium transition-colors",
        active
          ? "bg-primary text-surface"
          : "border border-card-border bg-surface text-muted",
      )}
    >
      <span>{children}</span>
      {typeof count === "number" ? (
        <span
          className={cn(
            "text-xs tabular-nums",
            active ? "text-[rgba(255,255,255,0.8)]" : "text-muted",
          )}
        >
          {count}
        </span>
      ) : null}
    </button>
  );
}

export function FilterDrawer({
  open,
  onClose,
  value,
  onApply,
  categories = [],
  q,
  lockCategory = false,
}: Props) {
  const [draft, setDraft] = useState<FilterState>(value);
  const [priceError, setPriceError] = useState<string | null>(null);
  const [brandSearch, setBrandSearch] = useState("");

  useEffect(() => {
    if (open) {
      setDraft(value);
      setPriceError(null);
      setBrandSearch("");
    }
  }, [open, value]);

  // Counted without the brand, size and condition filters, so choosing one
  // option doesn't hide the others.
  const facetQuery = searchParamsFor(
    { category: draft.category },
    { q, limit: "1" },
  ).toString();
  const { data: facets } = useQuery({
    queryKey: ["search-facets", facetQuery],
    queryFn: async () => {
      const res = await apiFetchWithMeta<unknown[]>(`/search?${facetQuery}`, {
        skipAuth: true,
      });
      return res.meta?.facets as Facets | undefined;
    },
    enabled: open,
    staleTime: 60_000,
  });

  function reset() {
    setDraft(lockCategory ? { category: value.category } : {});
    setPriceError(null);
  }

  function apply() {
    const min = draft.minPrice?.trim();
    const max = draft.maxPrice?.trim();
    if (min && Number.isNaN(Number(min))) {
      setPriceError("Min price must be a number");
      return;
    }
    if (max && Number.isNaN(Number(max))) {
      setPriceError("Max price must be a number");
      return;
    }
    if (min && max && Number(min) > Number(max)) {
      setPriceError("Min price cannot be greater than max");
      return;
    }
    setPriceError(null);
    onApply({
      ...draft,
      minPrice: min || undefined,
      maxPrice: max || undefined,
    });
    onClose();
  }

  const brandFacets = facets?.brand ?? [];
  const sizeFacets = facets?.size ?? [];

  // Prefer live facet sizes so options match the catalog; fall back when empty.
  const sizeOptions: Array<{ value: string; count?: number }> = (() => {
    const base: Array<{ value: string; count?: number }> =
      sizeFacets.length > 0
        ? sizeFacets.map((s) => ({ value: s.value, count: s.count }))
        : FALLBACK_SIZES.map((value) => ({ value }));
    if (draft.size && !base.some((s) => s.value === draft.size)) {
      return [{ value: draft.size }, ...base];
    }
    return base;
  })();

  const selectedBrands = splitList(draft.brand);
  const term = brandSearch.trim().toLowerCase();
  // Selected brands stay visible even when they don't match the brand search.
  const brandOptions: Array<{ value: string; count?: number }> = [
    ...selectedBrands
      .filter((value) => !brandFacets.some((b) => b.value === value))
      .map((value) => ({ value })),
    ...brandFacets,
  ].filter(
    (b) =>
      selectedBrands.includes(b.value) || b.value.toLowerCase().includes(term),
  );

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Filters"
      footer={
        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={reset}>
            Reset
          </Button>
          <Button className="flex-1" onClick={apply}>
            Apply
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-6">
        {categories.length > 0 && !lockCategory ? (
          <section>
            <h3 className="mb-3 text-sm font-semibold">Category</h3>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <Pill
                  key={c.slug}
                  active={draft.category === c.slug}
                  onClick={() =>
                    setDraft((d) => ({
                      ...d,
                      category: d.category === c.slug ? undefined : c.slug,
                    }))
                  }
                >
                  {c.name}
                </Pill>
              ))}
            </div>
          </section>
        ) : null}

        <section>
          <h3 className="mb-3 text-sm font-semibold">Condition</h3>
          <div className="flex flex-wrap gap-2">
            {CONDITIONS.map((c) => {
              const label =
                CONDITION_BADGE[c as ListingConditionKey]?.label ?? c;
              const facetCount = facets?.condition?.find(
                (f) => f.value === c,
              )?.count;
              return (
                <Pill
                  key={c}
                  active={draft.condition === c}
                  count={facetCount}
                  onClick={() =>
                    setDraft((d) => ({
                      ...d,
                      condition: d.condition === c ? undefined : c,
                    }))
                  }
                >
                  {label}
                </Pill>
              );
            })}
          </div>
        </section>

        <section>
          <h3 className="mb-3 text-sm font-semibold">Size</h3>
          <div className="flex flex-wrap gap-2">
            {sizeOptions.map((s) => (
              <Pill
                key={s.value}
                active={draft.size === s.value}
                count={s.count}
                onClick={() =>
                  setDraft((d) => ({
                    ...d,
                    size: d.size === s.value ? undefined : s.value,
                  }))
                }
              >
                {s.value}
              </Pill>
            ))}
          </div>
        </section>

        <section>
          <h3 className="mb-3 text-sm font-semibold">
            Brand
            <span className="ml-2 font-normal text-muted">
              Choose one or more
            </span>
          </h3>
          {brandFacets.length > 8 ? (
            <div className="mb-3">
              <Input
                label="Find a brand"
                value={brandSearch}
                onChange={(e) => setBrandSearch(e.target.value)}
                placeholder="e.g. Burberry"
              />
            </div>
          ) : null}
          {brandOptions.length ? (
            <div className="flex flex-wrap gap-2">
              {brandOptions.map((b) => (
                <Pill
                  key={b.value}
                  active={selectedBrands.includes(b.value)}
                  count={b.count}
                  onClick={() =>
                    setDraft((d) => ({
                      ...d,
                      brand: toggleInList(d.brand, b.value),
                    }))
                  }
                >
                  {b.value}
                </Pill>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted">
              {term ? "No brand matches that." : "No brands to show."}
            </p>
          )}
        </section>

        <section>
          <h3 className="mb-3 text-sm font-semibold">Price (AED)</h3>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Min"
              inputMode="decimal"
              value={draft.minPrice ?? ""}
              onChange={(e) => {
                setPriceError(null);
                setDraft((d) => ({
                  ...d,
                  minPrice: e.target.value || undefined,
                }));
              }}
              placeholder="0"
            />
            <Input
              label="Max"
              inputMode="decimal"
              value={draft.maxPrice ?? ""}
              onChange={(e) => {
                setPriceError(null);
                setDraft((d) => ({
                  ...d,
                  maxPrice: e.target.value || undefined,
                }));
              }}
              placeholder="Any"
            />
          </div>
          {priceError ? (
            <p className="mt-2 text-xs text-muted" role="alert">
              {priceError}
            </p>
          ) : null}
        </section>
      </div>
    </Sheet>
  );
}
