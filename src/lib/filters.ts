import { CONDITION_BADGE, type ListingConditionKey } from "@repose/ui";

export type FilterState = {
  category?: string;
  /** One or more brands, comma-separated (the API's list format). */
  brand?: string;
  size?: string;
  minPrice?: string;
  maxPrice?: string;
  condition?: string;
};

export function splitList(value?: string): string[] {
  return value ? value.split(",").filter(Boolean) : [];
}

/** Adds the value to a comma-separated list, or removes it if present. */
export function toggleInList(
  list: string | undefined,
  value: string,
): string | undefined {
  const values = splitList(list);
  const next = values.includes(value)
    ? values.filter((v) => v !== value)
    : [...values, value];
  return next.length ? next.join(",") : undefined;
}

export type FilterChip = {
  id: string;
  label: string;
  /** The filters left after removing this one. */
  without: FilterState;
};

export function filterChips(
  filters: FilterState,
  categoryName?: (slug: string) => string,
): FilterChip[] {
  const chips: FilterChip[] = [];
  const { category, condition, size, minPrice, maxPrice } = filters;

  // A category page passes no namer: its category isn't a removable filter.
  if (category && categoryName) {
    chips.push({
      id: "category",
      label: categoryName(category),
      without: { ...filters, category: undefined },
    });
  }
  for (const brand of splitList(filters.brand)) {
    chips.push({
      id: `brand:${brand}`,
      label: brand,
      without: { ...filters, brand: toggleInList(filters.brand, brand) },
    });
  }
  if (condition) {
    chips.push({
      id: "condition",
      label:
        CONDITION_BADGE[condition as ListingConditionKey]?.label ??
        condition.replace(/_/g, " "),
      without: { ...filters, condition: undefined },
    });
  }
  if (size) {
    chips.push({
      id: "size",
      label: `Size ${size}`,
      without: { ...filters, size: undefined },
    });
  }
  if (minPrice || maxPrice) {
    chips.push({
      id: "price",
      label:
        minPrice && maxPrice
          ? `AED ${minPrice}–${maxPrice}`
          : minPrice
            ? `From AED ${minPrice}`
            : `Up to AED ${maxPrice}`,
      without: { ...filters, minPrice: undefined, maxPrice: undefined },
    });
  }
  return chips;
}

export function searchParamsFor(
  filters: FilterState,
  extra: Record<string, string | undefined> = {},
): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...extra, ...filters })) {
    if (value) params.set(key, value);
  }
  return params;
}
