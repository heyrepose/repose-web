import type { Metadata } from "next";
import Link from "next/link";
import { serverFetchWithMeta } from "@/lib/api-client";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "Designers",
  description: "Shop pre-loved fashion on Repose by designer and brand.",
};

export default async function DesignersPage() {
  const { meta, error } = await serverFetchWithMeta<unknown[]>(
    "/search?limit=1",
    { next: { revalidate: 300 } },
  );
  const brands = [...(meta?.facets?.brand ?? [])]
    .filter((b) => b.value)
    .sort((a, b) => a.value.localeCompare(b.value));

  const groups = new Map<string, typeof brands>();
  for (const brand of brands) {
    const first = brand.value.charAt(0).toUpperCase();
    const letter = /[A-Z]/.test(first) ? first : "#";
    groups.set(letter, [...(groups.get(letter) ?? []), brand]);
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Designers"
        subtitle="Every brand with pieces for sale right now."
        crumbs={[{ label: "Home", href: "/" }, { label: "Designers" }]}
      />
      {!brands.length ? (
        <EmptyState
          title={error ? "Could not load designers" : "No designers yet"}
          description={
            error
              ? "Please try again in a moment."
              : "Brands appear here as pieces are listed."
          }
        />
      ) : (
        [...groups].map(([letter, items]) => (
          <section key={letter}>
            <h2 className="mb-3 border-b border-card-border pb-2 text-lg font-bold text-primary">
              {letter}
            </h2>
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
              {items.map((b) => (
                <li key={b.value}>
                  <Link
                    href={`/search?brand=${encodeURIComponent(b.value)}`}
                    className="flex min-h-[56px] items-center justify-between gap-2 rounded-card border border-card-border bg-surface px-4 py-3 shadow-card transition-colors hover:border-primary"
                  >
                    <span className="truncate text-sm font-semibold">
                      {b.value}
                    </span>
                    <span className="shrink-0 text-xs text-muted">
                      {b.count}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
