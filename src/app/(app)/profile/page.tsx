"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
  ChevronRight,
  Heart,
  Package,
  Settings,
  ShoppingBag,
  Wallet,
  MapPin,
  Pencil,
  MessageCircle,
  Shield,
  BarChart3,
  LogOut,
  Receipt,
  type LucideIcon,
} from "lucide-react";
import { apiFetch, signOut } from "@/lib/api-client";
import { useAuth } from "@/lib/hooks";
import { formatAed } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { useState } from "react";

type Me = {
  id: string;
  fullName: string;
  username?: string | null;
  avatarUrl?: string | null;
  ratingAvg?: number | string;
  ratingCount?: number;
  itemsSoldCount?: number;
  itemsBoughtCount?: number;
  role?: string;
};

type WalletSummary = { balanceAed: string };

type MenuItem = {
  href: string;
  label: string;
  hint: string;
  icon: LucideIcon;
};

const GROUPS: Array<{ title: string; items: MenuItem[] }> = [
  {
    title: "Buying",
    items: [
      {
        href: "/orders",
        label: "Orders",
        hint: "Track your purchases",
        icon: ShoppingBag,
      },
      {
        href: "/saved",
        label: "Saved items",
        hint: "Your wishlist",
        icon: Heart,
      },
      {
        href: "/profile/addresses",
        label: "Addresses",
        hint: "Delivery details",
        icon: MapPin,
      },
      {
        href: "/messages",
        label: "Messages",
        hint: "Chat with sellers and buyers",
        icon: MessageCircle,
      },
    ],
  },
  {
    title: "Selling",
    items: [
      {
        href: "/profile/listings",
        label: "My listings",
        hint: "Active, sold and drafts",
        icon: Package,
      },
      {
        href: "/orders?role=seller",
        label: "Sales",
        hint: "Orders to ship",
        icon: Receipt,
      },
      {
        href: "/profile/seller",
        label: "Seller dashboard",
        hint: "See how you're doing",
        icon: BarChart3,
      },
      {
        href: "/profile/wallet",
        label: "Wallet",
        hint: "Earnings and withdrawals",
        icon: Wallet,
      },
    ],
  },
  {
    title: "Account",
    items: [
      {
        href: "/profile/edit",
        label: "Edit profile",
        hint: "Name, bio and photo",
        icon: Pencil,
      },
      {
        href: "/settings",
        label: "Settings",
        hint: "Security and notifications",
        icon: Settings,
      },
    ],
  },
];

export default function ProfilePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [logoutOpen, setLogoutOpen] = useState(false);

  const { data: me, isLoading } = useQuery({
    queryKey: ["me"],
    queryFn: () => apiFetch<Me>("/users/me"),
  });

  const { data: wallet } = useQuery({
    queryKey: ["wallet"],
    queryFn: () => apiFetch<WalletSummary>("/wallet"),
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner />
      </div>
    );
  }

  const name = me?.fullName ?? user?.fullName ?? "Profile";
  const ratingAvg =
    me?.ratingAvg != null && me.ratingAvg !== "" ? Number(me.ratingAvg) : null;
  const isAdmin = me?.role === "ADMIN" || user?.role === "ADMIN";
  const groups = isAdmin
    ? GROUPS.map((g) =>
        g.title === "Account"
          ? {
              ...g,
              items: [
                ...g.items,
                {
                  href: "/admin",
                  label: "Admin",
                  hint: "Manage the marketplace",
                  icon: Shield,
                },
              ],
            }
          : g,
      )
    : GROUPS;

  return (
    <div className="mx-auto grid max-w-5xl items-start gap-6 lg:grid-cols-[320px_1fr]">
      <aside className="flex flex-col gap-4 lg:sticky lg:top-32">
        <div className="overflow-hidden rounded-card border border-card-border bg-surface text-center shadow-card">
          <div className="h-20 bg-primary" aria-hidden />
          <div className="flex flex-col items-center px-5 pb-5">
            <div className="relative -mt-12 h-24 w-24 overflow-hidden rounded-full bg-accent-soft ring-4 ring-surface">
              {me?.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={me.avatarUrl}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center text-2xl font-bold text-primary">
                  {name.slice(0, 1).toUpperCase()}
                </span>
              )}
            </div>
            <h1 className="mt-3 text-xl font-bold tracking-tight">{name}</h1>
            {me?.username ? (
              <Link
                href={`/seller/${me.username}`}
                className="py-1 text-sm text-muted hover:text-primary"
              >
                @{me.username}
              </Link>
            ) : null}
            <dl className="mt-3 grid w-full grid-cols-3 divide-x divide-card-border rounded-card border border-card-border">
              {[
                { label: "Sold", value: me?.itemsSoldCount ?? 0 },
                { label: "Bought", value: me?.itemsBoughtCount ?? 0 },
                {
                  label: "Rating",
                  value:
                    me?.ratingCount &&
                    ratingAvg != null &&
                    !Number.isNaN(ratingAvg)
                      ? ratingAvg.toFixed(1)
                      : "—",
                },
              ].map((stat) => (
                <div key={stat.label} className="py-3">
                  <dd className="text-lg font-bold text-primary">
                    {stat.value}
                  </dd>
                  <dt className="text-xs text-muted">{stat.label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {wallet ? (
          <Link
            href="/profile/wallet"
            className="group flex items-center justify-between rounded-card bg-primary px-5 py-5 text-surface shadow-card"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-accent-soft">
                Wallet balance
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums">
                {formatAed(wallet.balanceAed)}
              </p>
            </div>
            <ChevronRight className="h-5 w-5 text-accent-soft transition-transform group-hover:translate-x-1" />
          </Link>
        ) : null}

        <Button
          variant="outline"
          className="hidden w-full lg:flex"
          onClick={() => setLogoutOpen(true)}
        >
          <LogOut className="h-4 w-4" />
          Log out
        </Button>
      </aside>

      <div className="flex min-w-0 flex-col gap-6">
        {groups.map((group) => (
          <section key={group.title}>
            <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-muted">
              {group.title}
            </h2>
            <nav className="grid gap-3 sm:grid-cols-2">
              {group.items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex min-h-[72px] items-center gap-3 rounded-card border border-card-border bg-surface p-4 transition-all hover:border-primary hover:shadow-card"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent-soft text-primary">
                    <item.icon className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold">
                      {item.label}
                    </span>
                    <span className="block text-xs text-muted">
                      {item.hint}
                    </span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                </Link>
              ))}
            </nav>
          </section>
        ))}

        <Button
          variant="outline"
          className="w-full lg:hidden"
          onClick={() => setLogoutOpen(true)}
        >
          <LogOut className="h-4 w-4" />
          Log out
        </Button>
      </div>

      <ConfirmDialog
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        onConfirm={async () => {
          await signOut();
          toast("Signed out", "default");
          window.location.href = "/";
        }}
        title="Log out?"
        description="You’ll need to sign in again to save items, message sellers, or checkout."
        confirmLabel="Log out"
        destructive
      />
    </div>
  );
}
