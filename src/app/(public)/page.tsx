import type { Metadata } from "next";
import type { ProductCardItem } from "@repose/api-types";
import { Reveal } from "@/components/ui/reveal";
import { jsonLdScript } from "@/lib/json-ld";
import { HomeHero } from "@/components/home/home-hero";
import {
  ShopByCategory,
  type HomeCategoryCard,
} from "@/components/home/shop-by-category";
import { FollowingFeed } from "@/components/home/following-feed";
import { RecentlyViewedRail } from "@/components/product/recently-viewed-rail";
import { NewArrivals } from "@/components/home/new-arrivals";
import { ClosetWorthBanner } from "@/components/home/closet-worth-banner";
import { CuratedTrustSection } from "@/components/home/curated-trust-section";
import { MemberAndBrandsSection } from "@/components/home/member-and-brands-section";
import { serverFetch, serverFetchWithMeta } from "@/lib/api-client";
import { SITE_URL } from "@/lib/site";

export const revalidate = 120;

export const metadata: Metadata = {
  description:
    "Buy and sell pre-loved clothing, shoes, bags and accessories in the UAE. Pay securely in AED. Listing is free.",
  alternates: { canonical: "/" },
};

const WEBSITE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Repose",
  url: SITE_URL,
};

const CATEGORY_ORDER = ["men", "women", "shoes", "bags", "accessories"] as const;

type Category = {
  id: string;
  name: string;
  slug: string;
};

async function loadCategories(): Promise<HomeCategoryCard[]> {
  const { data: all } = await serverFetch<Category[]>("/categories", {
    next: { revalidate: 120 },
  });

  const bySlug = new Map((all ?? []).map((c) => [c.slug, c]));
  const ordered = CATEGORY_ORDER.map((slug) => bySlug.get(slug)).filter(
    (c): c is Category => Boolean(c),
  );
  const list =
    ordered.length > 0
      ? ordered
      : (all ?? []).slice(0, 5);

  const cards = await Promise.all(
    list.map(async (cat) => {
      const { data, meta } = await serverFetchWithMeta<ProductCardItem[]>(
        `/search?category=${encodeURIComponent(cat.slug)}&sort=newest&limit=1`,
        { next: { revalidate: 120 } },
      );
      return {
        name: cat.name,
        slug: cat.slug,
        listingCount: meta?.resultCount ?? data?.length ?? 0,
        imageUrl: data?.[0]?.mainImageUrl ?? null,
      };
    }),
  );

  return cards;
}

async function loadNewArrivals() {
  const { data, meta } = await serverFetchWithMeta<ProductCardItem[]>(
    "/search?sort=newest&limit=5",
    { next: { revalidate: 120 } },
  );
  return {
    items: data ?? [],
    totalCount: meta?.resultCount ?? null,
  };
}

export default async function HomePage() {
  const [categories, arrivals] = await Promise.all([
    loadCategories(),
    loadNewArrivals(),
  ]);

  const menListingCount =
    categories.find((c) => c.slug === "men")?.listingCount ?? null;

  return (
    <div className="flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(WEBSITE_JSON_LD) }}
      />
      <HomeHero />

      {/* Full-bleed past the shell's max-width and gutters, like the hero */}
      <div className="relative left-1/2 -ml-[50vw] mt-10 flex w-screen flex-col gap-10 px-4 pb-8 sm:px-5 md:mt-10 md:gap-12 md:pb-10 lg:px-6">
        <Reveal><ShopByCategory categories={categories} /></Reveal>
        <FollowingFeed />
        <RecentlyViewedRail title="Pick up where you left off" limit={5} className="" />
        <Reveal><NewArrivals items={arrivals.items} totalCount={arrivals.totalCount} /></Reveal>
        <Reveal><ClosetWorthBanner /></Reveal>
        <Reveal><CuratedTrustSection menListingCount={menListingCount} /></Reveal>
        <Reveal><MemberAndBrandsSection /></Reveal>
      </div>
    </div>
  );
}
