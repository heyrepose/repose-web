"use client";

import { usePathname } from "next/navigation";
import { useEffect, type CSSProperties, type ReactNode } from "react";
import { BottomNav } from "@/components/nav/bottom-nav";
import { cn } from "@/lib/utils";
import { SiteFooter } from "@/components/nav/site-footer";
import { TopAppBar } from "@/components/nav/top-app-bar";

export function AppShell({
  children,
  showBottomNav = true,
  showFooter = true,
}: {
  children: ReactNode;
  showBottomNav?: boolean;
  showFooter?: boolean;
}) {
  const pathname = usePathname();
  // Every page opens at the top (unless the address points at a section).
  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, [pathname]);
  // Pages that open with a full-width banner cancel the shell's top padding
  // themselves; chat is a fixed-height screen. Everything else gets room to breathe.
  const bannerTop =
    pathname === "/" ||
    pathname === "/profile" ||
    pathname === "/designers" ||
    pathname.startsWith("/seller/") ||
    pathname.startsWith("/category/");
  const chat = pathname.startsWith("/messages");
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return <>{children}</>;
  }

  return (
    <div
      // Sand background on the home page only; everywhere else is a soft off-white.
      // Overriding the token recolours the header and every bg-bg inside.
      style={
        pathname === "/"
          ? undefined
          : ({ "--color-bg": "#fcfaf6" } as CSSProperties)
      }
      className="flex min-h-screen flex-col overflow-x-clip bg-bg"
    >
      <a
        href="#main"
        className="sr-only z-[70] rounded-pill bg-primary text-sm font-semibold text-surface focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:px-4 focus:py-3"
      >
        Skip to content
      </a>
      <TopAppBar />
      <main id="main" key={pathname} tabIndex={-1} className={cn(
          "animate-page-in",
          "mx-auto w-full max-w-[1440px] flex-1 px-4 outline-none lg:px-8",
          chat
            ? "py-4 pb-24 md:pb-8"
            : bannerTop
              ? "pt-4 pb-24 md:pb-16"
              : "pb-28 pt-8 md:pb-20 md:pt-12",
        )}>
        {children}
      </main>
      {showFooter ? <SiteFooter /> : null}
      {showBottomNav ? <BottomNav /> : null}
    </div>
  );
}
