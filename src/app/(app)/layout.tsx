"use client";

import type { ReactNode } from "react";
import { useAuth } from "@/lib/hooks";
import { AuthGate } from "@/components/auth/auth-gate";
import { Spinner } from "@/components/ui/spinner";

export default function AppLayout({ children }: { children: ReactNode }) {
  const { isAuthenticated, hydrated } = useAuth();

  if (!hydrated) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3">
        <Spinner />
        <p className="text-sm text-muted">Checking session…</p>
      </div>
    );
  }

  // Signed-out visitors stay on this URL; the page appears as soon as they log in.
  if (!isAuthenticated) return <AuthGate />;

  return <>{children}</>;
}
