"use client";

import { useQuery } from "@tanstack/react-query";
import Image from "@/components/ui/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Suspense,
  useEffect,
  useRef,
  useState,
  type ComponentType,
} from "react";
import {
  ArrowUpRight,
  BarChart3,
  ChevronRight,
  ExternalLink,
  Heart,
  LayoutGrid,
  LogOut,
  MapPin,
  MessageCircle,
  Package,
  Pencil,
  Receipt,
  Settings,
  ShoppingBag,
  Star,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { apiFetch, signOut } from "@/lib/api-client";
import { useAuth } from "@/lib/hooks";
import { cn, formatAed } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import dynamic from "next/dynamic";
import {
  FormSkeleton,
  PanelListSkeleton,
  ProfileHubSkeleton,
  SettingsRowsSkeleton,
  DashboardSkeleton,
  WalletSkeleton,
  AddressCardsSkeleton,
  ListingRowsSkeleton,
  PanelHeaderSkeleton,
} from "@/components/ui/page-skeletons";
import { GridSkeleton } from "@/components/ui/loading";
import { PanelHeader } from "@/components/profile/panel-header";

/**
 * Each section loads only when it is opened, so /profile does not ship all of them up front.
 * While a section loads it shows a placeholder shaped like that section.
 */
const OrdersPage = dynamic(() => import("@/app/(app)/orders/page"), {
  loading: () => <PanelListSkeleton />,
});
const ConversationList = dynamic(
  () => import("@/components/chat/conversation-list").then((m) => m.ConversationList),
  { loading: () => <PanelListSkeleton rows={5} /> },
);
const SavedView = dynamic(
  () => import("@/components/profile/saved-view").then((m) => m.SavedView),
  {
    loading: () => (
      <div className="flex flex-col gap-6">
        <PanelHeaderSkeleton />
        <GridSkeleton items={6} />
      </div>
    ),
  },
);
const SettingsPage = dynamic(() => import("@/app/(app)/settings/page"), {
  loading: () => <SettingsRowsSkeleton />,
});
const AddressesPage = dynamic(() => import("@/app/(app)/profile/addresses/page"), {
  loading: () => (
    <div className="flex flex-col gap-6">
      <PanelHeaderSkeleton action />
      <AddressCardsSkeleton />
    </div>
  ),
});
const EditProfilePage = dynamic(() => import("@/app/(app)/profile/edit/page"), {
  loading: () => <FormSkeleton fields={5} />,
});
const MyListingsPage = dynamic(() => import("@/app/(app)/profile/listings/page"), {
  loading: () => (
    <div className="flex flex-col gap-6">
      <PanelHeaderSkeleton action />
      <ListingRowsSkeleton />
    </div>
  ),
});
const SellerDashboardPage = dynamic(() => import("@/app/(app)/profile/seller/page"), {
  loading: () => <DashboardSkeleton />,
});
const WalletPage = dynamic(() => import("@/app/(app)/profile/wallet/page"), {
  loading: () => <WalletSkeleton />,
});

function MessagesPanel() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PanelHeader
        eyebrow="Buying"
        title="Messages"
        subtitle="Chat with sellers and buyers."
      />
      <ConversationList embedded />
    </div>
  );
}

/** Horizontally scrolling pills: fades at the edge, wheel and drag scroll sideways, keeps the chosen one in view. */
function SectionPills({
  sections,
  activeId,
  onSelect,
}: {
  sections: Section[];
  activeId: string;
  onSelect: (section: Section) => void;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    const chosen = el?.querySelector<HTMLElement>("[aria-current=page]");
    if (!el || !chosen) return;
    el.scrollTo({
      left: chosen.offsetLeft - (el.clientWidth - chosen.clientWidth) / 2,
      behavior: "smooth",
    });
  }, [activeId]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // A mouse wheel moves the row sideways instead of the page.
    const onWheel = (e: WheelEvent) => {
      if (
        el.scrollWidth <= el.clientWidth ||
        Math.abs(e.deltaX) > Math.abs(e.deltaY)
      )
        return;
      const max = el.scrollWidth - el.clientWidth;
      const next = el.scrollLeft + e.deltaY;
      if (
        (e.deltaY < 0 && el.scrollLeft <= 0) ||
        (e.deltaY > 0 && el.scrollLeft >= max)
      )
        return;
      e.preventDefault();
      el.scrollLeft = Math.max(0, Math.min(max, next));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    // Click-and-drag for mouse users.
    let down = false;
    let moved = false;
    let startX = 0;
    let startLeft = 0;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      down = true;
      moved = false;
      startX = e.clientX;
      startLeft = el.scrollLeft;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      el.scrollLeft = startLeft - dx;
    };
    const onUp = () => {
      down = false;
    };
    const onClick = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    el.addEventListener("click", onClick, true);
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      el.removeEventListener("click", onClick, true);
    };
  }, []);

  return (
    <nav
      ref={ref}
      aria-label="Account sections"
      className="no-scrollbar relative -mx-5 mt-6 flex cursor-grab snap-x gap-2 overflow-x-auto scroll-smooth px-5 pr-12 [mask-image:linear-gradient(to_right,black_90%,transparent)] active:cursor-grabbing sm:-mx-8 sm:px-8 sm:pr-14 lg:hidden"
    >
      {sections.map((section) => {
        const selected = section.id === activeId;
        return (
          <button
            key={section.id}
            type="button"
            onClick={() => onSelect(section)}
            aria-current={selected ? "page" : undefined}
            className={cn(
              "inline-flex h-11 shrink-0 snap-start select-none items-center gap-2 rounded-pill px-4 text-sm font-medium transition-colors",
              selected
                ? "bg-primary text-white"
                : "bg-bg text-text hover:bg-tint hover:text-primary",
            )}
          >
            <section.icon className="h-4 w-4" strokeWidth={1.75} />
            {section.label}
          </button>
        );
      })}
    </nav>
  );
}

function SavedPanel() {
  return <SavedView embedded />;
}

type Me = {
  id: string;
  fullName: string;
  username?: string | null;
  avatarUrl?: string | null;
  ratingAvg?: number | string;
  ratingCount?: number;
  itemsSoldCount?: number;
  itemsBoughtCount?: number;
};

type WalletSummary = { balanceAed: string };

type Section = {
  id: string;
  label: string;
  hint: string;
  icon: LucideIcon;
  /** Shown in the panel when picked. Without one the item opens its own page. */
  Panel?: ComponentType;
  /** Extra address parameters, e.g. the seller view of Orders. */
  query?: string;
  href?: string;
};

const OVERVIEW: Section = {
  id: "overview",
  label: "Overview",
  hint: "Your account at a glance",
  icon: LayoutGrid,
};

const GROUPS: Array<{ title: string; items: Section[] }> = [
  {
    title: "Buying",
    items: [
      {
        id: "orders",
        label: "Orders",
        hint: "Track your purchases",
        icon: ShoppingBag,
        Panel: OrdersPage,
      },
      {
        id: "saved",
        label: "Saved items",
        hint: "Your wishlist",
        icon: Heart,
        Panel: SavedPanel,
      },
      {
        id: "addresses",
        label: "Addresses",
        hint: "Delivery details",
        icon: MapPin,
        Panel: AddressesPage,
      },
      {
        id: "messages",
        label: "Messages",
        hint: "Chat with sellers and buyers",
        icon: MessageCircle,
        Panel: MessagesPanel,
      },
    ],
  },
  {
    title: "Selling",
    items: [
      {
        id: "listings",
        label: "My listings",
        hint: "Active, sold and drafts",
        icon: Package,
        Panel: MyListingsPage,
      },
      {
        id: "sales",
        label: "Sales",
        hint: "Orders to ship",
        icon: Receipt,
        Panel: OrdersPage,
        query: "role=seller",
      },
      {
        id: "dashboard",
        label: "Seller dashboard",
        hint: "See how you're doing",
        icon: BarChart3,
        Panel: SellerDashboardPage,
      },
      {
        id: "wallet",
        label: "Wallet",
        hint: "Earnings and withdrawals",
        icon: Wallet,
        Panel: WalletPage,
      },
    ],
  },
  {
    title: "Account",
    items: [
      {
        id: "edit",
        label: "Edit profile",
        hint: "Name, bio and photo",
        icon: Pencil,
        Panel: EditProfilePage,
      },
      {
        id: "settings",
        label: "Settings",
        hint: "Security and notifications",
        icon: Settings,
        Panel: SettingsPage,
      },
    ],
  },
];

const ALL_SECTIONS: Section[] = [
  OVERVIEW,
  ...GROUPS.flatMap((group) => group.items),
];

function sectionHref(section: Section) {
  if (section.href) return section.href;
  if (section.id === OVERVIEW.id) return "/profile";
  return `/profile?tab=${section.id}${section.query ? `&${section.query}` : ""}`;
}

function Overview({
  me,
  wallet,
  hasRating,
  ratingAvg,
  onSelect,
}: {
  onSelect: (section: Section) => void;
  me?: Me;
  wallet?: WalletSummary;
  hasRating: boolean;
  ratingAvg: number | null;
}) {
  const firstName = me?.fullName?.split(" ")[0];
  const stats = [
    { label: "Items sold", value: me?.itemsSoldCount ?? 0, icon: Package },
    {
      label: "Items bought",
      value: me?.itemsBoughtCount ?? 0,
      icon: ShoppingBag,
    },
    {
      label: "Seller rating",
      value: hasRating ? ratingAvg!.toFixed(1) : "—",
      icon: Star,
    },
  ];
  const shortcuts = [
    GROUPS[0].items[0],
    GROUPS[1].items[0],
    GROUPS[1].items[1],
    GROUPS[2].items[0],
  ];

  return (
    <div className="flex flex-col gap-8">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
          Overview
        </p>
        <h2 className="mt-1 text-[28px] font-semibold leading-tight tracking-tight md:text-[32px]">
          {firstName ? `Welcome back, ${firstName}` : "Welcome back"}
        </h2>
        <p className="mt-1.5 text-sm text-muted">
          Pick anything from the menu to manage it right here.
        </p>
      </div>

      {/* Numbers: soft tiles, no outlines */}
      <dl className="grid grid-cols-3 gap-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col gap-3 rounded-[18px] bg-bg px-4 py-5 sm:px-5"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface text-primary">
              <stat.icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </span>
            <div>
              <dd className="text-3xl font-semibold tracking-tight text-primary md:text-4xl">
                {stat.value}
              </dd>
              <dt className="mt-0.5 text-xs text-muted sm:text-sm">
                {stat.label}
              </dt>
            </div>
          </div>
        ))}
      </dl>

      {wallet ? (
        <Link
          href="/profile?tab=wallet"
          onClick={(e) => {
            const wallet = ALL_SECTIONS.find((x) => x.id === "wallet");
            if (!wallet || e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault();
            onSelect(wallet);
          }}
          className="group relative flex items-center justify-between gap-6 overflow-hidden rounded-[22px] bg-primary px-6 py-7 text-surface sm:px-8"
        >
          {/* Soft rings for depth */}
          <span
            aria-hidden
            className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full bg-white/[0.06]"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute -bottom-20 right-24 h-44 w-44 rounded-full bg-white/[0.05]"
          />
          <div className="relative">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent-soft">
              Wallet balance
            </p>
            <p className="mt-2 text-4xl font-semibold tracking-tight tabular-nums">
              {formatAed(wallet.balanceAed)}
            </p>
            <p className="mt-1 text-sm text-accent-soft">
              Earnings and withdrawals
            </p>
          </div>
          <span className="relative inline-flex h-11 shrink-0 items-center gap-1.5 rounded-pill bg-[#c3dc63] px-5 text-sm font-semibold text-primary transition-colors group-hover:bg-[#d2e87a]">
            Open wallet
            <ChevronRight className="h-4 w-4" />
          </span>
        </Link>
      ) : null}

      <div>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-muted">
          Quick actions
        </h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {shortcuts.map((item) => (
            <Link
              key={item.id}
              href={sectionHref(item)}
              onClick={(e) => {
                if (item.href || e.metaKey || e.ctrlKey || e.shiftKey) return;
                e.preventDefault();
                onSelect(item);
              }}
              className="group flex items-center gap-4 rounded-[18px] bg-bg p-4 transition-colors hover:bg-accent-soft/70"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-surface text-primary transition-colors group-hover:bg-primary group-hover:text-surface">
                <item.icon className="h-6 w-6" strokeWidth={1.6} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold">
                  {item.label}
                </span>
                <span className="block truncate text-sm text-muted">
                  {item.hint}
                </span>
              </span>
              <ArrowUpRight className="h-5 w-5 shrink-0 text-muted transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function MenuRow({
  section,
  selected,
  onSelect,
}: {
  section: Section;
  selected: boolean;
  onSelect: (section: Section) => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(section)}
        aria-current={selected ? "page" : undefined}
        className={cn(
          "group flex min-h-[52px] w-full items-center gap-3 rounded-[14px] px-3 text-left transition-colors",
          selected
            ? "bg-primary text-white"
            : "text-text hover:bg-accent-soft/60",
        )}
      >
        <section.icon
          className={cn("h-5 w-5 shrink-0", selected ? "" : "text-primary")}
          strokeWidth={1.7}
        />
        <span className="min-w-0 flex-1 text-[15px] font-medium">
          {section.label}
        </span>
        {section.href ? (
          <ExternalLink className="h-4 w-4 shrink-0 text-muted" aria-hidden />
        ) : (
          <ChevronRight
            className={cn(
              "h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5",
              selected ? "text-white/80" : "text-muted",
            )}
          />
        )}
      </button>
    </li>
  );
}

function ProfileView() {
  const { user } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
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
    return <ProfileHubSkeleton />;
  }

  // Orders and Sales share one page and differ only by the role parameter.
  const tab = searchParams.get("tab") ?? OVERVIEW.id;
  const activeId =
    tab === "orders" && searchParams.get("role") === "seller" ? "sales" : tab;
  const activeSection =
    ALL_SECTIONS.find((s) => s.id === activeId && !s.href) ?? OVERVIEW;
  const Panel = activeSection.Panel;

  const name = me?.fullName ?? user?.fullName ?? "Profile";
  const ratingAvg =
    me?.ratingAvg != null && me.ratingAvg !== "" ? Number(me.ratingAvg) : null;
  const hasRating =
    Boolean(me?.ratingCount) && ratingAvg != null && !Number.isNaN(ratingAvg);
  const initials = name.slice(0, 2).toUpperCase();

  const go = (section: Section) => {
    if (section.href) {
      router.push(section.href);
      return;
    }
    // Client-only URL update: no navigation, so no loading boundary and no scroll reset.
    window.history.replaceState(
      null,
      "",
      `${pathname}${sectionHref(section).slice("/profile".length)}`,
    );
  };

  return (
    /* Full-bleed past the shell's gutters, like the home hero */
    <div className="relative left-1/2 -ml-[50vw] -mt-4 w-screen">
      <div className="relative h-40 overflow-hidden bg-[#dcd3bf] sm:h-52 md:h-60 lg:h-72">
        <Image
          src="/images/banner-profile.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_62%]"
        />
      </div>

      <div className="mx-auto grid w-full max-w-[1200px] gap-x-10 px-5 sm:px-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:px-10">
        {/* ── Left: identity + menu ─────────────────────────────── */}
        <aside className="min-w-0 lg:pb-10">
          <div className="relative z-10 -mt-20 h-40 w-40 lg:-mt-32 lg:h-56 lg:w-56">
            <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-bg shadow-[0_10px_30px_rgba(0,0,0,0.18)] ring-[5px] ring-primary">
              {me?.avatarUrl ? (
                <Image
                    src={me.avatarUrl}
                    alt=""
                    fill
                    sizes="224px"
                    className="object-cover"
                  />
              ) : (
                <span className="text-5xl font-bold text-primary lg:text-7xl">
                  {initials}
                </span>
              )}
            </div>
            <Link
              href="/profile?tab=edit"
              aria-label="Edit profile photo"
              className="absolute bottom-2 right-2 flex h-11 w-11 items-center justify-center rounded-full bg-primary text-white ring-[3px] ring-surface transition-transform hover:scale-105 lg:bottom-4 lg:right-4 lg:h-12 lg:w-12"
            >
              <Pencil className="h-4 w-4" />
            </Link>
          </div>

          <h1 className="mt-5 text-3xl font-bold tracking-tight lg:text-[32px] lg:leading-[1.1]">
            {name}
          </h1>
          {me?.username ? (
            <Link
              href={`/seller/${me.username}`}
              className="mt-2 inline-flex items-center gap-1.5 text-base text-muted hover:text-primary"
            >
              @{me.username}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            </Link>
          ) : null}
          <p className="mt-1 text-base text-muted">
            {hasRating ? (
              <>
                <span className="font-bold text-text">
                  {ratingAvg!.toFixed(1)}
                </span>{" "}
                ({me?.ratingCount}{" "}
                {me?.ratingCount === 1 ? "review" : "reviews"})
              </>
            ) : (
              "No reviews yet"
            )}
          </p>

          {/* Phones and tablets: a scrolling row of pills */}
          <SectionPills
            sections={ALL_SECTIONS}
            activeId={activeSection.id}
            onSelect={go}
          />

          {/* Desktop: grouped side menu */}
          <nav
            aria-label="Account sections"
            // Pinned under the header and scrolls on its own when taller than the window.
            className="thin-scrollbar mt-8 hidden overscroll-contain pr-1 lg:sticky lg:top-[calc(var(--app-header-height,8rem)+1.5rem)] lg:block lg:max-h-[calc(100dvh-var(--app-header-height,8rem)-3rem)] lg:overflow-y-auto"
          >
            <ul className="flex flex-col gap-1">
              <MenuRow
                section={OVERVIEW}
                selected={OVERVIEW.id === activeSection.id}
                onSelect={go}
              />
            </ul>
            {GROUPS.map((group) => (
              <div key={group.title} className="mt-6">
                <h2 className="mb-2 px-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                  {group.title}
                </h2>
                <ul className="flex flex-col gap-1">
                  {group.items.map((section) => (
                    <MenuRow
                      key={section.id}
                      section={section}
                      selected={section.id === activeSection.id}
                      onSelect={go}
                    />
                  ))}
                </ul>
              </div>
            ))}
            <Button
              variant="outline"
              className="mt-8 w-full"
              onClick={() => setLogoutOpen(true)}
            >
              <LogOut className="h-4 w-4" />
              Log out
            </Button>
          </nav>
        </aside>

        {/* ── Right: the picked section ─────────────────────────── */}
        <section
          aria-live="polite"
          className="mb-10 mt-6 min-w-0 self-start rounded-[24px] border border-card-border bg-surface p-5 sm:p-8 lg:mt-8"
        >
          {Panel ? (
            <Panel />
          ) : (
            <Overview
              onSelect={go}
              me={me}
              wallet={wallet}
              hasRating={hasRating}
              ratingAvg={ratingAvg}
            />
          )}
        </section>

        <div className="mb-12 lg:hidden">
          <Button
            variant="outline"
            className="w-full"
            onClick={() => setLogoutOpen(true)}
          >
            <LogOut className="h-4 w-4" />
            Log out
          </Button>
        </div>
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

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfileHubSkeleton />}>
      <ProfileView />
    </Suspense>
  );
}
