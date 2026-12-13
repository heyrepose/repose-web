import type { Metadata } from "next";
import Image from "@/components/ui/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { serverFetchWithMeta } from "@/lib/api-client";
import { EmptyState } from "@/components/ui/empty-state";
import { CategoryBanner } from "@/components/category/category-banner";

export const metadata: Metadata = {
  title: "Designers",
  description: "Shop pre-loved fashion on Repose by designer and brand.",
};

/** Logos we already ship for the home page's brand row. */
const LOGOS: Record<string, string> = {
  rolex: "/brand_logos/rolex.png",
  nike: "/brand_logos/nike.png",
  gucci: "/brand_logos/Gucci.png",
  zara: "/brand_logos/zara.png",
  adidas: "/brand_logos/adidas.png",
  "h&m": "/brand_logos/h&m.png",
  cartier: "/brand_logos/cartier.png",
};

const ALPHABET = ["#", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];

function brandHref(name: string) {
  return `/search?brand=${encodeURIComponent(name)}`;
}

function pieces(n: number) {
  return `${n.toLocaleString("en-US")} ${n === 1 ? "piece" : "pieces"}`;
}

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

  const top = [...brands].sort((a, b) => b.count - a.count).slice(0, 8);
  const total = brands.length;

  return (
    <div className="flex flex-col pb-10">
      <CategoryBanner
        slug="designers"
        eyebrow="Shop by brand"
        title="Designers"
        description="Every brand with pieces for sale right now, from everyday favourites to luxury houses."
        crumbs={[{ label: "Home", href: "/" }, { label: "Designers" }]}
        meta={total ? `${total.toLocaleString("en-US")} brands` : undefined}
      />

      {!brands.length ? (
        <EmptyState
          className="mt-8"
          title={error ? "Could not load designers" : "No designers yet"}
          description={
            error
              ? "Please try again in a moment."
              : "Brands appear here as pieces are listed."
          }
        />
      ) : (
        <>
          {/* ── Most listed ─────────────────────────────────────── */}
          <section className="mt-10">
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                  Most listed
                </p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight text-primary md:text-[28px]">
                  Top designers
                </h2>
              </div>
            </div>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:gap-4">
              {top.map((b) => {
                const logo = LOGOS[b.value.toLowerCase()];
                return (
                  <li key={b.value}>
                    <Link
                      href={brandHref(b.value)}
                      className="group flex h-full flex-col justify-between gap-6 rounded-[20px] border border-card-border bg-surface p-5 transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-card"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-bg">
                          {logo ? (
                            <Image
                              src={logo}
                              alt=""
                              width={56}
                              height={56}
                              className="h-9 w-9 object-contain"
                            />
                          ) : (
                            <span className="text-lg font-semibold text-primary">
                              {b.value.slice(0, 2).toUpperCase()}
                            </span>
                          )}
                        </span>
                        <ArrowUpRight className="h-5 w-5 text-muted transition-colors group-hover:text-primary" />
                      </div>
                      <div>
                        <p className="truncate text-base font-semibold">
                          {b.value}
                        </p>
                        <p className="mt-0.5 text-sm text-muted">
                          {pieces(b.count)}
                        </p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* ── A–Z jump bar ────────────────────────────────────── */}
          <nav
            aria-label="Jump to letter"
            className="sticky top-[var(--app-header-height,8rem)] z-20 -mx-4 mt-12 border-y border-card-border bg-bg px-4 py-2.5 lg:-mx-8 lg:px-8"
          >
            <ul className="no-scrollbar flex gap-1 overflow-x-auto md:justify-between">
              {ALPHABET.map((letter) => {
                const has = groups.has(letter);
                return (
                  <li key={letter} className="shrink-0">
                    {has ? (
                      <a
                        href={`#letter-${letter === "#" ? "num" : letter}`}
                        className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-surface"
                      >
                        {letter}
                      </a>
                    ) : (
                      <span className="flex h-9 w-9 items-center justify-center text-sm text-card-border">
                        {letter}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* ── A–Z ─────────────────────────────────────────────── */}
          <div className="mt-8 flex flex-col gap-10">
            {[...groups].map(([letter, items]) => (
              <section
                key={letter}
                id={`letter-${letter === "#" ? "num" : letter}`}
                className="grid scroll-mt-[calc(var(--app-header-height,8rem)+4rem)] gap-4 md:grid-cols-[96px_minmax(0,1fr)]"
              >
                <h2 className="text-[40px] font-semibold leading-none tracking-tight text-primary md:text-[56px]">
                  {letter}
                </h2>
                <ul className="grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((b) => (
                    <li key={b.value}>
                      <Link
                        href={brandHref(b.value)}
                        className="group flex min-h-[52px] items-center justify-between gap-3 border-b border-card-border py-3"
                      >
                        <span className="truncate text-[15px] font-medium transition-colors group-hover:text-primary">
                          {b.value}
                        </span>
                        <span className="shrink-0 rounded-pill bg-surface px-2.5 py-0.5 text-xs font-medium text-muted ring-1 ring-card-border transition-colors group-hover:bg-primary group-hover:text-surface group-hover:ring-primary">
                          {b.count}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
