"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/search?filter=new-arrivals&sort=newest", label: "New Arrivals" },
  { href: "/designers", label: "Designers" },
  { href: "/category/women", label: "Women" },
  { href: "/category/men", label: "Men" },
  { href: "/category/shoes", label: "Shoes" },
  { href: "/category/bags", label: "Bags" },
  { href: "/category/accessories", label: "Accessories" },
] as const;

function Links({
  current,
  overlay = false,
}: {
  current?: string;
  /** Sits on the home hero: white text, no background. */
  overlay?: boolean;
}) {
  return (
    // On phones the row scrolls; the fade shows there is more to the right.
    <ul className="no-scrollbar flex h-14 items-stretch overflow-x-auto px-2 pr-10 [mask-image:linear-gradient(to_right,black_88%,transparent)] md:justify-center md:gap-3 md:px-4 md:[mask-image:none]">
      {LINKS.map((link, i) => {
        const active = link.href === current;
        return (
          <li key={link.href} className="flex shrink-0">
            <Link
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex items-center border-b-2 px-3.5 text-[13px] transition-colors md:px-5 md:text-[15px]",
                overlay
                  ? active
                    ? "border-white font-bold text-white"
                    : "border-transparent font-medium text-white hover:text-white/80"
                  : active
                    ? "border-primary font-bold text-primary hover:text-primary"
                    : "border-transparent font-medium text-text hover:text-primary",
              )}
            >
              {/* Each word rises in on load; on hover it rolls up and a copy takes its place. */}
              <span className="group/word block overflow-hidden">
                <span
                  className="animate-word-rise block"
                  style={{ animationDelay: `${i * 70}ms` }}
                >
                  <span className="relative block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/word:-translate-y-full">
                    {link.label}
                    <span
                      aria-hidden
                      className="absolute left-0 top-full block whitespace-nowrap"
                    >
                      {link.label}
                    </span>
                  </span>
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function CurrentLinks({ overlay }: { overlay: boolean }) {
  const pathname = usePathname();
  const filter = useSearchParams().get("filter");
  const current =
    pathname === "/search" && filter === "new-arrivals"
      ? LINKS[0].href
      : LINKS.find((link) => link.href === pathname)?.href;
  return <Links current={current} overlay={overlay} />;
}

/**
 * Category row under the header, marking the page you are on. On profile pages
 * it floats transparent over the profile banner with white text until you scroll.
 */
export function CategoryNav() {
  const pathname = usePathname();
  const overlayPage = pathname === "/profile" || pathname.startsWith("/seller/");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!overlayPage) return;
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [overlayPage]);

  const overlay = overlayPage && !scrolled;

  return (
    <nav
      aria-label="Categories"
      className={cn(
        "transition-colors",
        overlayPage
          ? "absolute inset-x-0 top-full z-10"
          : "border-y border-card-border",
        overlayPage && overlay && "bg-gradient-to-b from-black/35 to-transparent",
        overlayPage && !overlay && "border-y border-card-border bg-bg",
      )}
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Reading the address needs a boundary on pre-rendered pages. */}
        <Suspense fallback={<Links overlay={overlay} />}>
          <CurrentLinks overlay={overlay} />
        </Suspense>
      </div>
    </nav>
  );
}
