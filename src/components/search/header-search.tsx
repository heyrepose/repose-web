"use client";

import { ArrowLeft, Search } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { SearchBox } from "@/components/search/search-box";
import { useModalFocus } from "@/lib/use-modal-focus";
import { cn } from "@/lib/utils";

/** The header field on wider screens, filled in on the results page. */
function CurrentSearch() {
  const pathname = usePathname();
  const q = useSearchParams().get("q") ?? "";
  return <SearchBox query={pathname === "/search" ? q : ""} />;
}

export function HeaderSearch() {
  return (
    <div className="relative mx-2 hidden min-w-0 max-w-2xl flex-1 sm:block md:mx-6">
      {/* Reading the address needs a boundary on pre-rendered pages. */}
      <Suspense fallback={<SearchBox />}>
        <CurrentSearch />
      </Suspense>
    </div>
  );
}

/** On phones, the search icon opens a full-screen search. */
export function MobileSearch() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const panelRef = useModalFocus<HTMLDivElement>(open);

  useEffect(close, [pathname, close]);

  // Explore opens with its own search field, so the icon waits until that
  // field has scrolled out of view.
  const [fieldInView, setFieldInView] = useState(false);
  useEffect(() => {
    const update = () =>
      setFieldInView(pathname === "/search" && window.scrollY < 120);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, close]);

  return (
    <>
      <button
        type="button"
        aria-label="Open search"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className={cn(
          "flex h-11 w-11 items-center justify-center rounded-full text-primary hover:bg-tint sm:hidden",
          fieldInView && "invisible",
        )}
      >
        <Search className="h-5 w-5" />
      </button>
      {open
        ? createPortal(
            <div
              ref={panelRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-label="Search"
              className="fixed inset-0 z-50 overflow-y-auto bg-surface px-3 pb-8 pt-[max(0.75rem,env(safe-area-inset-top))] outline-none animate-fade-in sm:hidden"
            >
              <div className="flex items-start gap-1">
                <button
                  type="button"
                  aria-label="Close search"
                  onClick={close}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-tint"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <SearchBox
                  inline
                  autoFocus
                  onDone={close}
                  className="min-w-0 flex-1"
                />
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
