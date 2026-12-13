"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Bell,
  Heart,
  MessageCircle,
  ShoppingBag,
  User,
} from "lucide-react";
import { useAuth } from "@/lib/hooks";
import { useAuthStore } from "@/lib/auth-store";
import { getApiBaseUrl } from "@/lib/api-client";
import { useCartCount } from "@/lib/cart";
import { useUnreadMessages } from "@/lib/unread";
import { CountBadge } from "@/components/ui/count-badge";
import { useAuthModal } from "@/lib/auth-modal";
import {
  HeaderSearch,
  MobileSearch,
} from "@/components/search/header-search";
import { CategoryNav } from "./category-nav";

export function TopAppBar() {
  const { isAuthenticated, hydrated } = useAuth();
  const headerRef = useRef<HTMLElement>(null);
  const cartCount = useCartCount();
  const unreadMessages = useUnreadMessages();
  const openAuth = useAuthModal((s) => s.open);

  useLayoutEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const sync = () => {
      document.documentElement.style.setProperty(
        "--app-header-height",
        `${el.offsetHeight}px`,
      );
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => {
      ro.disconnect();
      document.documentElement.style.removeProperty("--app-header-height");
    };
  }, []);

  const { data: unreadCount = 0 } = useQuery({
    queryKey: ["notifications", "count"],
    enabled: isAuthenticated,
    queryFn: async () => {
      const token = useAuthStore.getState().accessToken;
      const res = await fetch(`${getApiBaseUrl()}/notifications?limit=30`, {
        credentials: "include",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) return 0;
      const json = (await res.json()) as {
        data: Array<{ isRead?: boolean; readAt?: string | null }>;
        meta?: { unreadCount?: number };
      };
      if (typeof json.meta?.unreadCount === "number") {
        return json.meta.unreadCount;
      }
      return (json.data ?? []).filter((n) => !(n.isRead || n.readAt)).length;
    },
    refetchInterval: 60_000,
  });

  const iconLink =
    "relative h-11 w-11 shrink-0 items-center justify-center rounded-full text-text transition-colors hover:bg-tint hover:text-primary";

  return (
    <>
      {/* Scrolls away, so only the navigation stays pinned. */}
      <p className="flex h-7 items-center justify-center truncate bg-primary px-4 text-[10px] tracking-wide text-white md:text-[11px]">
        Pre-loved fashion in the UAE · Protected payments · New arrivals daily
      </p>

      <header ref={headerRef} className="sticky top-0 z-40 w-full bg-bg font-sans">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-4 py-2 md:py-3 lg:px-8">
          <Link
            href="/"
            aria-label="Repose home"
            className="flex min-h-[44px] shrink-0 items-center font-brand text-2xl leading-none text-primary md:text-3xl"
          >
            Repose
          </Link>

          <HeaderSearch />

          <div className="flex shrink-0 items-center md:gap-1">
            <MobileSearch />

            {/* Below md the bottom bar has Sell, Messages and Profile. */}
            <Link
              href="/sell"
              className="mr-1 hidden h-11 items-center justify-center whitespace-nowrap rounded-pill bg-primary px-4 text-[13px] font-semibold text-surface transition-opacity hover:opacity-90 md:inline-flex lg:px-5"
            >
              Sell<span className="hidden lg:inline">&nbsp;an item</span>
            </Link>

            {isAuthenticated ? (
              <>
                <Link
                  href="/saved"
                  className={`${iconLink} hidden md:flex`}
                  aria-label="Saved items"
                >
                  <Heart className="h-5 w-5" strokeWidth={1.75} />
                </Link>
                <Link
                  href="/messages"
                  className={`${iconLink} hidden md:flex`}
                  aria-label={
                    unreadMessages
                      ? `Messages, ${unreadMessages} unread`
                      : "Messages"
                  }
                >
                  <MessageCircle className="h-5 w-5" strokeWidth={1.75} />
                  <CountBadge count={unreadMessages} className="right-1 top-1.5" />
                </Link>
                <Link
                  href="/notifications"
                  className={`${iconLink} flex`}
                  aria-label={
                    unreadCount > 0
                      ? `Notifications, ${unreadCount} unread`
                      : "Notifications"
                  }
                >
                  <Bell className="h-5 w-5" strokeWidth={1.75} />
                  {unreadCount > 0 ? (
                    <span className="absolute right-2.5 top-2 h-2.5 w-2.5 rounded-full bg-[#c3dc63] ring-2 ring-bg" />
                  ) : null}
                </Link>
                <Link
                  href="/profile"
                  className={`${iconLink} hidden md:flex`}
                  aria-label="Profile"
                >
                  <User className="h-5 w-5" strokeWidth={1.75} />
                </Link>
              </>
            ) : (
              <button
                type="button"
                onClick={() => openAuth("login")}
                // Hidden until the session check ends, so it never flashes for members.
                className={`h-11 whitespace-nowrap rounded-pill px-3 text-[13px] font-semibold text-primary hover:bg-tint ${hydrated ? "" : "invisible"}`}
              >
                Sign in
              </button>
            )}

            <Link
              href="/cart"
              className={`${iconLink} flex`}
              aria-label={cartCount > 0 ? `Bag, ${cartCount} items` : "Bag"}
            >
              <ShoppingBag className="h-5 w-5" strokeWidth={1.75} />
              <CountBadge count={cartCount} className="right-1 top-1.5" />
            </Link>
          </div>
        </div>

        <CategoryNav />
      </header>
    </>
  );
}
