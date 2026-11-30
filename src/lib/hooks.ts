"use client";

import { useCallback } from "react";
import { useAuthModal } from "./auth-modal";
import { useAuthStore, type AuthUser } from "./auth-store";

export function useAuth(): {
  accessToken: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  hydrated: boolean;
  clearSession: () => void;
} {
  const accessToken = useAuthStore((s) => s.accessToken);
  const user = useAuthStore((s) => s.user);
  const hydrated = useAuthStore((s) => s.hydrated);
  const clearSession = useAuthStore((s) => s.clearSession);

  return {
    accessToken,
    user,
    isAuthenticated: Boolean(accessToken),
    hydrated,
    clearSession,
  };
}

/**
 * Call before gated actions (save, message, checkout).
 * Opens the login modal over the current page when signed out.
 * Returns true if authenticated and action may proceed.
 */
export function useRequireAuth() {
  const open = useAuthModal((s) => s.open);
  const { isAuthenticated, hydrated } = useAuth();

  return useCallback(() => {
    if (!hydrated) return false;
    if (isAuthenticated) return true;
    open("login");
    return false;
  }, [hydrated, isAuthenticated, open]);
}
