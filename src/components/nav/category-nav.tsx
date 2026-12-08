"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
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

function Links({ current }: { current?: string }) {
  return (
    // On phones the row scrolls; the fade shows there is more to the right.
    <ul className="no-scrollbar flex h-11 items-stretch overflow-x-auto px-2 pr-10 [mask-image:linear-gradient(to_right,black_88%,transparent)] md:justify-center md:gap-2 md:px-4 md:[mask-image:none]">
      {LINKS.map((link) => {
        const active = link.href === current;
        return (
          <li key={link.href} className="flex shrink-0">
            <Link
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center border-b-2 px-2.5 text-xs transition-colors hover:text-primary md:px-3 md:text-[13px]",
                active
                  ? "border-primary font-bold text-primary"
                  : "border-transparent font-medium text-text",
              )}
            >
              {link.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function CurrentLinks() {
  const pathname = usePathname();
  const filter = useSearchParams().get("filter");
  const current =
    pathname === "/search" && filter === "new-arrivals"
      ? LINKS[0].href
      : LINKS.find((link) => link.href === pathname)?.href;
  return <Links current={current} />;
}

/** Category row under the header, marking the page you are on. */
export function CategoryNav() {
  return (
    <nav aria-label="Categories" className="border-y border-card-border">
      <div className="mx-auto max-w-[1440px]">
        {/* Reading the address needs a boundary on pre-rendered pages. */}
        <Suspense fallback={<Links />}>
          <CurrentLinks />
        </Suspense>
      </div>
    </nav>
  );
}
