import type { MetadataRoute } from "next";
import { serverFetch, serverFetchWithMeta } from "@/lib/api-client";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

/** A single sitemap file may hold 50,000 addresses. */
const MAX_PAGES = 49;

type Category = { slug: string };
type SitemapListing = { id: string; updatedAt: string };

async function allListings() {
  const listings: SitemapListing[] = [];
  let cursor: string | null = null;
  for (let page = 0; page < MAX_PAGES; page++) {
    const query: string = cursor ? `&cursor=${cursor}` : "";
    const res = await serverFetchWithMeta<SitemapListing[]>(
      `/listings/sitemap?limit=1000${query}`,
      { next: { revalidate } },
    );
    listings.push(...(res.data ?? []));
    cursor = res.meta?.nextCursor ?? null;
    if (!cursor) break;
  }
  return listings;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ data: categories }, listings] = await Promise.all([
    serverFetch<Category[]>("/categories", { next: { revalidate } }),
    allListings(),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "hourly", priority: 1 },
    { url: `${SITE_URL}/search`, changeFrequency: "hourly", priority: 0.8 },
    ...["/designers", "/about", "/help", "/contact", "/privacy"].map(
      (path) => ({
        url: `${SITE_URL}${path}`,
        changeFrequency: "monthly" as const,
        priority: 0.4,
      }),
    ),
  ];

  const categoryRoutes: MetadataRoute.Sitemap = (categories ?? [])
    .filter((c) => c.slug !== "kids")
    .map((c) => ({
      url: `${SITE_URL}/category/${c.slug}`,
      changeFrequency: "daily" as const,
      priority: 0.7,
    }));

  const listingRoutes: MetadataRoute.Sitemap = listings.map((l) => ({
    url: `${SITE_URL}/listing/${l.id}`,
    lastModified: l.updatedAt,
    changeFrequency: "daily" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...categoryRoutes, ...listingRoutes];
}
