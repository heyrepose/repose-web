"use client";

import { useQuery } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { apiFetch } from "@/lib/api-client";
import Link from "next/link";
import { useAuth } from "@/lib/hooks";
import { useAuthStore } from "@/lib/auth-store";
import { AuthGate } from "@/components/auth/auth-gate";
import { PageLoader } from "@/components/ui/loading";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/listings", label: "Listings" },
  { href: "/admin/reports", label: "Reports" },
  { href: "/admin/categories", label: "Categories" },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const { hydrated, isAuthenticated } = useAuth();
  const setSession = useAuthStore((s) => s.setSession);
  const accessToken = useAuthStore((s) => s.accessToken);
  const router = useRouter();
  const pathname = usePathname();

  const {
    data: me,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["me-role"],
    enabled: hydrated && isAuthenticated,
    queryFn: () =>
      apiFetch<{
        id: string;
        role: string;
        fullName?: string;
        username?: string | null;
      }>("/users/me"),
  });

  useEffect(() => {
    if (me && accessToken) {
      setSession({
        accessToken,
        user: {
          id: me.id,
          role: me.role,
          fullName: me.fullName,
          username: me.username,
        },
      });
    }
  }, [me, accessToken, setSession]);

  useEffect(() => {
    if (!hydrated || !isAuthenticated || isLoading) return;
    if (isError || (me && me.role !== "ADMIN")) {
      router.replace("/");
    }
  }, [hydrated, isAuthenticated, isLoading, isError, me, router]);

  if (hydrated && !isAuthenticated) return <AuthGate />;

  if (!hydrated || isLoading || !me || me.role !== "ADMIN") {
    return <PageLoader label="Checking admin access…" />;
  }

  return (
    <div>
      <nav
        aria-label="Admin"
        className="mb-6 flex flex-wrap gap-x-5 border-b border-card-border pb-2 text-sm font-medium"
      >
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={pathname === item.href ? "page" : undefined}
            className={cn(
              "inline-flex min-h-[44px] items-center",
              pathname === item.href
                ? "font-bold text-primary"
                : "text-muted hover:text-primary",
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      {children}
    </div>
  );
}
