import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/** Signed-in and admin pages have nothing for a search engine. */
const PRIVATE = [
  "/admin",
  "/cart",
  "/checkout",
  "/messages",
  "/notifications",
  "/orders",
  "/profile",
  "/saved",
  // Not a bare "/sell", which would also block "/seller/…".
  "/sell$",
  "/sell/",
  "/settings",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: PRIVATE },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
