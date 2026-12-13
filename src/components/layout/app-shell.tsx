"use client";

import { usePathname } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";
import { BottomNav } from "@/components/nav/bottom-nav";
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
      <main id="main" tabIndex={-1} className="outline-none mx-auto w-full max-w-[1440px] flex-1 px-4 lg:px-8 py-4 pb-24 md:pb-8">
        {children}
      </main>
      {showFooter ? <SiteFooter /> : null}
      {showBottomNav ? <BottomNav /> : null}
    </div>
  );
}
