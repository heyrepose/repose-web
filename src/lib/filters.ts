import { CONDITION_BADGE, type ListingConditionKey } from "@repose/ui";

export type FilterState = {
  category?: string;
  /** Brand, size and condition take several values, comma-separated. */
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
  for (const value of splitList(condition)) {
    chips.push({
      id: `condition:${value}`,
      label:
        CONDITION_BADGE[value as ListingConditionKey]?.label ??
        value.replace(/_/g, " "),
      without: { ...filters, condition: toggleInList(condition, value) },
    });
  }
  for (const value of splitList(size)) {
    chips.push({
      id: `size:${value}`,
      label: `Size ${value}`,
      without: { ...filters, size: toggleInList(size, value) },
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

/** Body for POST /users/me/saved-searches, or null when there is nothing to save. */
export function savedSearchBody(
  q: string | undefined,
  filters: FilterState,
): Record<string, unknown> | null {
  const body: Record<string, unknown> = {};
  if (q?.trim()) body.q = q.trim();
  if (filters.category) body.category = filters.category;
  for (const key of ["condition", "brand", "size"] as const) {
    const values = splitList(filters[key]);
    if (values.length) body[key] = values;
  }
  if (filters.minPrice !== undefined && filters.minPrice !== "")
    body.minPrice = Number(filters.minPrice);
  if (filters.maxPrice !== undefined && filters.maxPrice !== "")
    body.maxPrice = Number(filters.maxPrice);
  return Object.keys(body).length ? body : null;
}
