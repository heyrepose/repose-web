"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Bell,
  Heart,
  MapPin,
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

export function TopAppBar() {
  const { isAuthenticated } = useAuth();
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

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 w-full bg-bg font-sans"
    >
      {/* 1. Top Announcement Bar */}
      <div className="bg-primary px-4 h-7 flex items-center justify-center text-center text-[10px] font-normal tracking-wide text-white md:text-[11px]">
        Pre-loved fashion in the UAE · Protected payments · New arrivals daily
      </div>

      {/* 2. Main Navigation Bar */}
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-4 py-1.5 lg:px-8">
        {/* Brand Logo */}
        <Link
          href="/"
          className="shrink-0 font-brand text-2xl md:text-3xl leading-none text-primary"
        >
          Repose
        </Link>

        <HeaderSearch />

        {/* Right Side Actions */}
        <div className="flex items-center gap-2 md:gap-3 shrink-0">
          <MobileSearch />

          {/* Sell an item button */}
          <Link
            href="/sell"
            className="inline-flex h-8 items-center justify-center whitespace-nowrap rounded-md bg-primary px-2 min-[400px]:px-3 text-xs font-medium text-surface hover:bg-primary/90 transition-colors shadow-sm"
          >
            Sell an item
          </Link>

          {/* Auth links or Profile */}
          {isAuthenticated ? (
            <div className="flex items-center gap-1">
              {/* Below md the bottom bar and profile page carry these. */}
              <Link
                href="/saved"
                className="hidden h-8 w-8 items-center justify-center rounded-full text-text hover:bg-accent-soft/40 md:flex"
                aria-label="Saved items"
              >
                <Heart className="h-4 w-4" />
              </Link>
              <Link
                href="/messages"
                className="relative hidden h-8 w-8 items-center justify-center rounded-full text-text hover:bg-accent-soft/40 md:flex"
                aria-label={
                  unreadMessages
                    ? `Messages, ${unreadMessages} unread`
                    : "Messages"
                }
              >
                <MessageCircle className="h-4 w-4" />
                <CountBadge count={unreadMessages} />
              </Link>
              <Link
                href="/notifications"
                className="relative flex h-8 w-8 items-center justify-center rounded-full text-text hover:bg-accent-soft/40"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 ? (
                  <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-primary" />
                ) : null}
              </Link>
              <Link
                href="/profile"
                className="flex h-8 w-8 items-center justify-center rounded-full text-text hover:bg-accent-soft/40"
                aria-label="Profile"
              >
                <User className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => openAuth("login")}
              aria-label="Sign in / Sign up"
              className="flex h-8 min-w-8 items-center justify-center whitespace-nowrap text-xs font-medium text-text hover:opacity-80"
            >
              <User className="h-4 w-4 min-[400px]:hidden" />
              <span className="hidden min-[400px]:inline">
                Sign in / Sign up
              </span>
            </button>
          )}

          {/* Cart Bag Icon with badge */}
          <Link
            href="/cart"
            className="relative flex h-8 w-8 items-center justify-center text-text hover:opacity-80"
            aria-label="Bag"
          >
            <ShoppingBag className="h-4 w-4 stroke-[1.75]" />
            {cartCount > 0 ? (
              <span className="absolute -top-0.5 -right-1 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-accent-soft px-1 text-[9px] font-bold text-primary shadow-sm">
                {cartCount > 9 ? "9+" : cartCount}
              </span>
            ) : null}
          </Link>
        </div>
      </div>

      {/* 3. Sub-header / Category Navigation Bar */}
      <div className="border-t border-b border-card-border/60 bg-[#e7ded0]/60">
        <div className="relative mx-auto flex max-w-[1440px] h-9 items-center justify-center px-4 lg:px-8 text-[11px] md:text-xs font-medium">
          {/* Location tag */}
          <div className="absolute left-4 lg:left-8 hidden md:flex items-center gap-1 text-text/80 font-semibold tracking-wide uppercase shrink-0">
            <MapPin className="h-3 w-3 text-primary fill-primary/20" />
            <span>DUBAI - BUSINESS BAY</span>
          </div>

          {/* Category nav links */}
          <div className="flex w-full items-center justify-start gap-5 overflow-x-auto no-scrollbar md:w-auto md:justify-center md:gap-8">
            <Link
              href="/search?filter=new-arrivals"
              className="shrink-0 text-primary font-bold hover:opacity-80 transition-opacity"
            >
              New Arrivals
            </Link>
            <Link
              href="/designers"
              className="shrink-0 text-text/80 hover:text-text transition-colors"
            >
              Designers
            </Link>
            <Link
              href="/category/women"
              className="shrink-0 text-text/80 hover:text-text transition-colors"
            >
              Women
            </Link>
            <Link
              href="/category/men"
              className="shrink-0 text-text/80 hover:text-text transition-colors"
            >
              Men
            </Link>
            <Link
              href="/category/bags"
              className="shrink-0 text-text/80 hover:text-text transition-colors"
            >
              Bags
            </Link>
            <Link
              href="/category/accessories"
              className="shrink-0 text-text/80 hover:text-text transition-colors"
            >
              Accessories
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
