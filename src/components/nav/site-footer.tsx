"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const exploreLinks = [
  { href: "/category/women", label: "Women" },
  { href: "/category/men", label: "Men" },
  { href: "/category/shoes", label: "Shoes" },
  { href: "/category/bags", label: "Bags" },
  { href: "/category/accessories", label: "Accessories" },
] as const;

const sellLinks = [
  { href: "/sell", label: "Start Selling" },
  { href: "/help#selling", label: "Selling Guide" },
  { href: "/help#conditions", label: "Item Conditions" },
] as const;

const supportLinks = [
  { href: "/help", label: "Help" },
  { href: "/help#safety", label: "Safety" },
  { href: "/contact", label: "Contact" },
  { href: "/about", label: "About" },
] as const;

function FooterLinkGroup({
  title,
  links,
}: {
  title: string;
  links: ReadonlyArray<{ href: string; label: string }>;
}) {
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-surface">
        {title}
      </h3>
      <ul className="mt-4 flex flex-col gap-3">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              href={link.href}
              className="text-sm text-accent-soft/90 transition-colors hover:text-surface"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Spacious multi-column site footer — Deep Forest Green band. */
export function SiteFooter() {
  const pathname = usePathname();
  const year = new Date().getFullYear();
  // Chat is an app-like, full-height screen.
  if (pathname.startsWith("/messages")) return null;

  return (
    <footer className="mt-auto bg-primary pb-24 text-surface md:pb-0">
      <div className="mx-auto w-full max-w-6xl px-screen py-12 md:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-4">
            <Link
              href="/"
              className="font-brand text-[1.85rem] leading-none text-surface"
            >
              Repose
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-accent-soft/90">
              Pre-loved fashion for the UAE. Peer-to-peer closets, curated
              pieces, and circular style you can trust.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-8 md:gap-6">
            <FooterLinkGroup title="Explore" links={exploreLinks} />
            <FooterLinkGroup title="Sell" links={sellLinks} />
            <FooterLinkGroup title="Support" links={supportLinks} />
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-surface/20 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-accent-soft/80">
            © {year} Repose. All rights reserved. AED marketplace · UAE
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-accent-soft/80">
            <Link href="/privacy" className="hover:text-surface">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-surface">
              Terms
            </Link>
            <Link href="/help#safety" className="hover:text-surface">
              Safety
            </Link>
            <Link href="/contact" className="hover:text-surface">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
