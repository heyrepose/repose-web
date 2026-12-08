"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SUPPORT_EMAIL } from "@/lib/site";
import { cn } from "@/lib/utils";

const shopLinks = [
  { href: "/search?filter=new-arrivals&sort=newest", label: "New arrivals" },
  { href: "/designers", label: "Designers" },
  { href: "/category/women", label: "Women" },
  { href: "/category/men", label: "Men" },
  { href: "/category/shoes", label: "Shoes" },
  { href: "/category/bags", label: "Bags" },
  { href: "/category/accessories", label: "Accessories" },
] as const;

const sellLinks = [
  { href: "/sell", label: "Start selling" },
  { href: "/help#selling", label: "Selling guide" },
  { href: "/help#conditions", label: "Item conditions" },
  { href: "/help#payouts", label: "Getting paid" },
] as const;

const supportLinks = [
  { href: "/help", label: "Help" },
  { href: "/help#buying", label: "Buying and payment" },
  { href: "/help#safety", label: "Safety" },
  { href: "/contact", label: "Contact us" },
  { href: "/about", label: "About" },
] as const;

/** Comfortable to tap on phones, tighter with a mouse. */
const linkClass =
  "inline-flex min-h-[44px] items-center text-sm text-accent-soft underline-offset-4 hover:text-surface hover:underline md:min-h-[32px]";

function FooterLinkGroup({
  title,
  links,
  className,
}: {
  title: string;
  links: ReadonlyArray<{ href: string; label: string }>;
  className?: string;
}) {
  return (
    <nav aria-label={title} className={cn(className)}>
      <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-surface">
        {title}
      </h2>
      <ul className="mt-2">
        {links.map((link) => (
          <li key={link.label}>
            <Link href={link.href} className={linkClass}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SiteFooter() {
  const pathname = usePathname();
  const year = new Date().getFullYear();
  // Chat is an app-like, full-height screen.
  if (pathname.startsWith("/messages")) return null;

  return (
    <footer className="mt-auto bg-primary pb-20 text-surface md:pb-0">
      {/* Same width and gutters as the header, so edges line up. */}
      <div className="mx-auto w-full max-w-[1440px] px-4 py-10 md:py-14 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <Link
              href="/"
              aria-label="Repose home"
              className="inline-flex min-h-[44px] items-center font-brand text-[1.85rem] leading-none text-surface"
            >
              Repose
            </Link>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-accent-soft">
              Pre-loved fashion for the UAE. Buy and sell closet to closet, and
              give good pieces a second life.
            </p>
            <a href={`mailto:${SUPPORT_EMAIL}`} className={cn(linkClass, "mt-2")}>
              {SUPPORT_EMAIL}
            </a>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 md:col-span-8">
            <FooterLinkGroup
              title="Shop"
              links={shopLinks}
              className="row-span-2 sm:row-span-1"
            />
            <FooterLinkGroup title="Sell" links={sellLinks} />
            <FooterLinkGroup title="Support" links={supportLinks} />
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/20 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-accent-soft">
            © {year} Repose. Prices in AED.
          </p>
          <div className="flex gap-6">
            <Link href="/privacy" className={cn(linkClass, "text-xs")}>
              Privacy
            </Link>
            <Link href="/terms" className={cn(linkClass, "text-xs")}>
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
