"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BarChart3,
  ChevronDown,
  Flag,
  History,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  ShoppingBag,
  Tags,
  UserCog,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { PageLoader } from "@/components/ui/loading";
import { useToast } from "@/components/ui/toast";
import {
  apiFetch,
  refreshStaffSession,
  staffSignOut,
} from "@/lib/api-client";
import { useStaffSession, type StaffProfile } from "@/lib/staff-session";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** A permission key, or "superAdmin". */
  needs: string;
};

const SECTIONS: Array<{ label: string; items: NavItem[] }> = [
  {
    label: "Overview",
    items: [
      {
        href: "/admin",
        label: "Dashboard",
        icon: LayoutDashboard,
        needs: "dashboard:view",
      },
    ],
  },
  {
    label: "Marketplace",
    items: [
      {
        href: "/admin/orders",
        label: "Orders",
        icon: ShoppingBag,
        needs: "orders:view",
      },
      {
        href: "/admin/listings",
        label: "Listings",
        icon: Package,
        needs: "listings:view",
      },
      {
        href: "/admin/reports",
        label: "Reported listings",
        icon: Flag,
        needs: "listings:moderate",
      },
      {
        href: "/admin/categories",
        label: "Categories",
        icon: Tags,
        needs: "categories:manage",
      },
    ],
  },
  {
    label: "Customers",
    items: [
      {
        href: "/admin/customers",
        label: "Buyers and sellers",
        icon: Users,
        needs: "customers:view",
      },
    ],
  },
  {
    label: "Finance",
    items: [
      {
        href: "/admin/finance",
        label: "Sales and commission",
        icon: BarChart3,
        needs: "finance:view",
      },
    ],
  },
  {
    label: "Company",
    items: [
      {
        href: "/admin/staff",
        label: "Staff",
        icon: UserCog,
        needs: "superAdmin",
      },
      {
        href: "/admin/roles",
        label: "Roles and permissions",
        icon: ShieldCheck,
        needs: "superAdmin",
      },
      {
        href: "/admin/activity",
        label: "Activity",
        icon: History,
        needs: "activity:view",
      },
    ],
  },
];

/** Pages that stand alone, without the panel around them. */
const BARE = ["/admin/login", "/admin/change-password"];
const COLLAPSE_KEY = "repose-admin-collapsed";

function matches(pathname: string, href: string) {
  return href === "/admin"
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);
}

function allowedFor(staff: StaffProfile, needs: string) {
  return needs === "superAdmin"
    ? staff.isSuperAdmin
    : staff.permissions.includes(needs);
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const accessToken = useStaffSession((s) => s.accessToken);
  const staff = useStaffSession((s) => s.staff);
  const [checked, setChecked] = useState(false);
  const bare = BARE.includes(pathname);

  // Restore the session from the cookie on first load.
  useEffect(() => {
    if (useStaffSession.getState().accessToken) return setChecked(true);
    void refreshStaffSession().finally(() => setChecked(true));
  }, []);

  useEffect(() => {
    if (!checked) return;
    if (!accessToken) {
      if (pathname !== "/admin/login") {
        router.replace(
          `/admin/login?next=${encodeURIComponent(pathname)}`,
        );
      }
    } else if (
      staff?.mustChangePassword &&
      pathname !== "/admin/change-password"
    ) {
      router.replace("/admin/change-password");
    }
  }, [checked, accessToken, staff, pathname, router]);

  // Picks up role changes made while this tab is open.
  const me = useQuery({
    queryKey: ["admin-me", staff?.id],
    queryFn: () => apiFetch<StaffProfile>("/admin/me"),
    enabled: Boolean(accessToken) && !bare,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });
  useEffect(() => {
    const token = useStaffSession.getState().accessToken;
    if (me.data && token) {
      useStaffSession
        .getState()
        .setSession({ accessToken: token, staff: me.data });
    }
  }, [me.data]);

  async function logOut() {
    await staffSignOut();
    // Nothing from this account may show to the next one.
    queryClient.removeQueries({
      predicate: (q) => String(q.queryKey[0]).startsWith("admin"),
    });
    router.replace("/admin/login");
  }

  if (bare) {
    return checked ? <>{children}</> : <PageLoader />;
  }
  if (!checked || !staff || staff.mustChangePassword) {
    return <PageLoader label="Checking your access…" />;
  }

  return (
    <Panel staff={staff} onLogOut={logOut}>
      {children}
    </Panel>
  );
}

/**
 * How many reported listings are waiting for the team. Checked every 30 seconds
 * and announced when it goes up.
 */
function useReportAlert(enabled: boolean) {
  const { toast } = useToast();
  const query = useQuery({
    queryKey: ["admin-reports", "count"],
    queryFn: () => apiFetch<{ needsReview: number }>("/admin/reports/count"),
    enabled,
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
  });
  const count = query.data?.needsReview;
  const seen = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (count === undefined) return;
    const before = seen.current;
    seen.current = count;
    if (count > (before ?? 0)) {
      toast(
        count === 1
          ? "A reported listing needs review"
          : `${count} reported listings need review`,
        "default",
      );
    }
  }, [count, toast]);
  return enabled ? (count ?? 0) : 0;
}

function Panel({
  staff,
  onLogOut,
  children,
}: {
  staff: StaffProfile;
  onLogOut: () => void;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [closed, setClosed] = useState<string[]>([]);
  const waiting = useReportAlert(allowedFor(staff, "listings:moderate"));

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "1");
    } catch {
      /* storage unavailable */
    }
  }, []);
  useEffect(() => setDrawer(false), [pathname]);

  function toggleCollapsed() {
    setCollapsed((value) => {
      try {
        localStorage.setItem(COLLAPSE_KEY, value ? "0" : "1");
      } catch {
        /* storage unavailable */
      }
      return !value;
    });
  }

  const sections = SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) => allowedFor(staff, item.needs)),
  })).filter((section) => section.items.length);

  const current = SECTIONS.flatMap((s) => s.items).find((item) =>
    matches(pathname, item.href),
  );
  const allowed = !current || allowedFor(staff, current.needs);
  const router = useRouter();
  const start = sections[0]?.items[0]?.href;
  // A role without the dashboard starts on its first page instead.
  const elsewhere = !allowed && pathname === "/admin" ? start : undefined;
  useEffect(() => {
    if (elsewhere) router.replace(elsewhere);
  }, [elsewhere, router]);

  const dark =
    "rounded-[8px] hover:bg-[rgba(255,255,255,0.12)] focus-visible:outline-surface";

  const sidebar = (narrow: boolean) => (
    <div className="flex h-full flex-col bg-primary text-surface">
      <div
        className={cn(
          "flex items-center gap-2 border-b border-[rgba(255,255,255,0.18)] px-3 py-3",
          narrow ? "justify-center" : "justify-between",
        )}
      >
        {!narrow ? (
          <p className="min-w-0">
            <span className="font-brand text-2xl">Repose</span>
            <span className="ml-2 text-[11px] font-bold uppercase tracking-widest text-accent-soft">
              Admin
            </span>
          </p>
        ) : null}
        <button
          type="button"
          onClick={() => (drawer ? setDrawer(false) : toggleCollapsed())}
          aria-label={
            drawer ? "Close menu" : narrow ? "Expand menu" : "Collapse menu"
          }
          className={cn("flex h-10 w-10 shrink-0 items-center justify-center", dark)}
        >
          {drawer ? (
            <X className="h-5 w-5" />
          ) : narrow ? (
            <PanelLeftOpen className="h-5 w-5" />
          ) : (
            <PanelLeftClose className="h-5 w-5" />
          )}
        </button>
      </div>

      <nav aria-label="Admin" className="flex-1 overflow-y-auto px-2 py-3">
        {sections.map((section) => {
          const open = narrow || !closed.includes(section.label);
          return (
            <div key={section.label} className="mb-2">
              {!narrow ? (
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() =>
                    setClosed((list) =>
                      open
                        ? [...list, section.label]
                        : list.filter((l) => l !== section.label),
                    )
                  }
                  className={cn(
                    "flex min-h-[32px] w-full items-center justify-between px-3 text-[11px] font-bold uppercase tracking-wider text-accent-soft",
                    dark,
                  )}
                >
                  {section.label}
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 transition-transform",
                      !open && "-rotate-90",
                    )}
                    aria-hidden
                  />
                </button>
              ) : null}
              {open
                ? section.items.map((item) => {
                    const active = matches(pathname, item.href);
                    const alerts =
                      item.href === "/admin/reports" ? waiting : 0;
                    const label = alerts
                      ? `${item.label}, ${alerts} to review`
                      : item.label;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        aria-label={narrow ? label : undefined}
                        title={narrow ? label : undefined}
                        className={cn(
                          "relative flex min-h-[44px] items-center gap-3 px-3 text-sm font-semibold",
                          narrow && "justify-center",
                          active
                            ? "rounded-[8px] bg-surface text-primary focus-visible:outline-surface"
                            : dark,
                        )}
                      >
                        <item.icon className="h-4 w-4 shrink-0" aria-hidden />
                        {!narrow ? item.label : null}
                        {alerts ? (
                          <span
                            className={cn(
                              "flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11px] font-bold",
                              active
                                ? "bg-primary text-surface"
                                : "bg-surface text-primary",
                              narrow ? "absolute right-1 top-1" : "ml-auto",
                            )}
                          >
                            {alerts}
                          </span>
                        ) : null}
                      </Link>
                    );
                  })
                : null}
            </div>
          );
        })}
      </nav>

      <div className="border-t border-[rgba(255,255,255,0.18)] p-2">
        {!narrow ? (
          <div className="px-3 py-2">
            <p className="truncate text-sm font-bold">{staff.fullName}</p>
            <p className="truncate text-xs text-accent-soft">
              {staff.roleName}
            </p>
          </div>
        ) : null}
        <Link
          href="/admin/change-password"
          title="Change password"
          className={cn(
            "flex min-h-[40px] items-center gap-3 px-3 text-sm",
            narrow && "justify-center",
            dark,
          )}
        >
          <KeyRound className="h-4 w-4" aria-hidden />
          <span className={cn(narrow && "sr-only")}>Change password</span>
        </Link>
        <button
          type="button"
          onClick={onLogOut}
          title="Log out"
          className={cn(
            "flex min-h-[40px] w-full items-center gap-3 px-3 text-sm",
            narrow && "justify-center",
            dark,
          )}
        >
          <LogOut className="h-4 w-4" aria-hidden />
          <span className={cn(narrow && "sr-only")}>Log out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:flex">
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 lg:block",
          collapsed ? "w-16" : "w-60",
        )}
      >
        {sidebar(collapsed)}
      </aside>

      <div className="sticky top-0 z-30 flex items-center gap-3 bg-primary px-3 py-2 text-surface lg:hidden">
        <button
          type="button"
          aria-label="Open menu"
          aria-expanded={drawer}
          onClick={() => setDrawer(true)}
          className={cn("flex h-11 w-11 items-center justify-center", dark)}
        >
          <Menu className="h-5 w-5" />
        </button>
        <span className="font-brand text-xl">Repose</span>
        <span className="text-[11px] font-bold uppercase tracking-widest text-accent-soft">
          Admin
        </span>
      </div>
      {drawer ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            tabIndex={-1}
            onClick={() => setDrawer(false)}
            className="absolute inset-0 bg-[rgba(0,0,0,0.4)]"
          />
          <div className="relative h-full w-64">{sidebar(false)}</div>
        </div>
      ) : null}

      <main className="min-w-0 flex-1 px-4 py-5 lg:px-8 lg:py-7">
        <div className="mx-auto max-w-6xl">
          {allowed ? (
            children
          ) : (
            <p className="rounded-card border border-card-border bg-surface p-6 text-center text-sm">
              Your role doesn&apos;t include this page.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
