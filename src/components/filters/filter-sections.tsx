"use client";

import { Check, ChevronDown, Search } from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import type { ListingCondition } from "@repose/api-types";
import { CONDITION_BADGE } from "@repose/ui";
import { Button } from "@/components/ui/button";
import { splitList, toggleInList, type FilterState } from "@/lib/filters";
import type { SearchFacets } from "@/lib/use-search-facets";
import { cn } from "@/lib/utils";

const CONDITIONS = Object.keys(CONDITION_BADGE) as ListingCondition[];

const PRICE_BANDS = [
  { label: "Under 200", minPrice: undefined, maxPrice: "200" },
  { label: "200–500", minPrice: "200", maxPrice: "500" },
  { label: "500+", minPrice: "500", maxPrice: undefined },
];

const LETTER_SIZES = ["XXS", "XS", "S", "M", "L", "XL", "XXL"];

/** Letter sizes in order, then numbers, then everything else. */
function bySize(a: string, b: string): number {
  const rank = (size: string) => {
    const letter = LETTER_SIZES.indexOf(size.toUpperCase());
    if (letter >= 0) return letter;
    const number = Number.parseFloat(size);
    return Number.isNaN(number) ? 10_000 : 100 + number;
  };
  return rank(a) - rank(b) || a.localeCompare(b);
}

function Section({
  title,
  chosen,
  children,
}: {
  title: string;
  chosen: number;
  children: ReactNode;
}) {
  return (
    <details open className="group border-b border-card-border py-1">
      <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-2 text-sm font-bold [&::-webkit-details-marker]:hidden">
        <span>
          {title}
          {chosen ? (
            <span className="ml-2 rounded-full bg-primary px-1.5 py-0.5 text-[10px] text-surface">
              {chosen}
            </span>
          ) : null}
        </span>
        <ChevronDown
          className="h-4 w-4 text-muted transition-transform group-open:rotate-180"
          aria-hidden
        />
      </summary>
      <div className="pb-4 pt-1">{children}</div>
    </details>
  );
}

function CheckRow({
  checked,
  onChange,
  label,
  count,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  count?: number;
}) {
  return (
    <label
      className={cn(
        "flex min-h-[44px] cursor-pointer items-center gap-3 text-sm",
        // Still selectable, but visibly a dead end.
        count === 0 && !checked && "opacity-50",
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="peer sr-only"
      />
      <span
        className={cn(
          "flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2",
          checked
            ? "border-primary bg-primary text-surface"
            : "border-muted bg-surface",
        )}
        aria-hidden
      >
        {checked ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : null}
      </span>
      <span className="min-w-0 flex-1 break-words">{label}</span>
      {count !== undefined ? (
        <span className="text-xs tabular-nums text-muted">{count}</span>
      ) : null}
    </label>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "min-h-[44px] min-w-[44px] rounded-pill border px-3 text-sm font-medium transition-colors",
        active
          ? "border-primary bg-primary text-surface"
          : "border-card-border bg-surface text-text hover:border-primary",
      )}
    >
      {children}
    </button>
  );
}

function PriceFields({
  value,
  onChange,
}: {
  value: FilterState;
  onChange: (next: FilterState) => void;
}) {
  const [min, setMin] = useState(value.minPrice ?? "");
  const [max, setMax] = useState(value.maxPrice ?? "");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMin(value.minPrice ?? "");
    setMax(value.maxPrice ?? "");
    setError(null);
  }, [value.minPrice, value.maxPrice]);

  function apply(e?: FormEvent) {
    e?.preventDefault();
    const [low, high] = [min.trim(), max.trim()];
    if ([low, high].some((v) => v && !/^\d+(\.\d{1,2})?$/.test(v))) {
      return setError("Enter prices as numbers.");
    }
    if (low && high && Number(low) > Number(high)) {
      return setError("The lowest price is above the highest.");
    }
    setError(null);
    if (low === (value.minPrice ?? "") && high === (value.maxPrice ?? "")) {
      return;
    }
    onChange({
      ...value,
      minPrice: low || undefined,
      maxPrice: high || undefined,
    });
  }

  const input =
    "min-h-[44px] w-full min-w-0 rounded-card border border-card-border bg-surface px-3 text-base outline-none focus:border-primary focus:ring-2 focus:ring-accent-soft md:text-sm";

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {PRICE_BANDS.map((band) => {
          const active =
            value.minPrice === band.minPrice &&
            value.maxPrice === band.maxPrice;
          return (
            <Chip
              key={band.label}
              active={active}
              onClick={() =>
                onChange({
                  ...value,
                  minPrice: active ? undefined : band.minPrice,
                  maxPrice: active ? undefined : band.maxPrice,
                })
              }
            >
              {band.label}
            </Chip>
          );
        })}
      </div>
      {/* Not a <form>: this sits inside other layouts, and Enter is handled. */}
      <div
        className="flex items-center gap-2"
        onKeyDown={(e) => {
          if (e.key === "Enter") apply(e);
        }}
      >
        <input
          inputMode="decimal"
          value={min}
          onChange={(e) => setMin(e.target.value)}
          onBlur={() => apply()}
          placeholder="Min"
          aria-label="Lowest price in AED"
          className={input}
        />
        <span className="text-muted">–</span>
        <input
          inputMode="decimal"
          value={max}
          onChange={(e) => setMax(e.target.value)}
          onBlur={() => apply()}
          placeholder="Max"
          aria-label="Highest price in AED"
          className={input}
        />
        <Button type="button" size="sm" variant="outline" onClick={() => apply()}>
          Go
        </Button>
      </div>
      {error ? (
        <p className="text-xs font-semibold" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

type Props = {
  value: FilterState;
  onChange: (next: FilterState) => void;
  facets?: SearchFacets;
  categories?: Array<{ slug: string; name: string }>;
  /** Set on a category page, where the category is already chosen. */
  lockCategory?: boolean;
};

/** Every filter, shared by the desktop sidebar and the phone sheet. */
export function FilterSections({
  value,
  onChange,
  facets,
  categories = [],
  lockCategory,
}: Props) {
  const [brandSearch, setBrandSearch] = useState("");
  const brands = splitList(value.brand);
  const sizes = splitList(value.size);
  const conditions = splitList(value.condition);
  const toggle = (key: "brand" | "size" | "condition", option: string) =>
    onChange({ ...value, [key]: toggleInList(value[key], option) });

  const brandFacets = facets?.brand ?? [];
  const term = brandSearch.trim().toLowerCase();
  // Chosen brands stay listed, even without a match or a count.
  const brandOptions: Array<{ value: string; count?: number }> = [
    ...brands
      .filter((b) => !brandFacets.some((f) => f.value === b))
      .map((b) => ({ value: b })),
    ...brandFacets,
  ].filter(
    (b) => brands.includes(b.value) || b.value.toLowerCase().includes(term),
  );

  const sizeOptions = Array.from(
    new Set([...(facets?.size ?? []).map((s) => s.value), ...sizes]),
  ).sort(bySize);

  return (
    <div>
      {!lockCategory && categories.length ? (
        <Section title="Category" chosen={value.category ? 1 : 0}>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <Chip
                key={c.slug}
                active={value.category === c.slug}
                onClick={() =>
                  // Sizes and brands differ between categories.
                  onChange({
                    ...value,
                    category:
                      value.category === c.slug ? undefined : c.slug,
                    size: undefined,
                  })
                }
              >
                {c.name}
              </Chip>
            ))}
          </div>
        </Section>
      ) : null}

      <Section title="Condition" chosen={conditions.length}>
        {CONDITIONS.map((c) => (
          <CheckRow
            key={c}
            label={CONDITION_BADGE[c].label}
            // No number until the counts have loaded.
            count={
              facets &&
              (facets.condition?.find((f) => f.value === c)?.count ?? 0)
            }
            checked={conditions.includes(c)}
            onChange={() => toggle("condition", c)}
          />
        ))}
      </Section>

      <Section title="Price (AED)" chosen={value.minPrice || value.maxPrice ? 1 : 0}>
        <PriceFields value={value} onChange={onChange} />
      </Section>

      <Section title="Size" chosen={sizes.length}>
        {sizeOptions.length ? (
          <div className="flex flex-wrap gap-2">
            {sizeOptions.map((size) => (
              <Chip
                key={size}
                active={sizes.includes(size)}
                onClick={() => toggle("size", size)}
              >
                {size}
              </Chip>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">
            {facets ? "No sizes to show." : "Loading…"}
          </p>
        )}
      </Section>

      <Section title="Brand" chosen={brands.length}>
        {brandFacets.length > 8 ? (
          <div className="relative mb-2">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden
            />
            <input
              value={brandSearch}
              onChange={(e) => setBrandSearch(e.target.value)}
              placeholder="Find a brand"
              aria-label="Find a brand"
              className="min-h-[44px] w-full rounded-pill border border-card-border bg-surface pl-9 pr-3 text-base outline-none focus:border-primary focus:ring-2 focus:ring-accent-soft md:text-sm"
            />
          </div>
        ) : null}
        <div className="max-h-60 overflow-y-auto pr-1">
          {brandOptions.map((b) => (
            <CheckRow
              key={b.value}
              label={b.value}
              count={b.count}
              checked={brands.includes(b.value)}
              onChange={() => toggle("brand", b.value)}
            />
          ))}
          {!brandOptions.length ? (
            <p className="text-sm text-muted">
              {term
                ? "No brand matches that."
                : facets
                  ? "No brands to show."
                  : "Loading…"}
            </p>
          ) : null}
        </div>
      </Section>
    </div>
  );
}
