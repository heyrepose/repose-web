"use client";

import { useRouter } from "next/navigation";
import { useCallback, type ReactNode } from "react";
import { apiFetch } from "@/lib/api-client";
import { useAuthModal } from "@/lib/auth-modal";
import { useAuthStore, type AuthUser } from "@/lib/auth-store";
import { cn } from "@/lib/utils";

/**
 * Stores a new session, closes the modal and follows the return path, if any. Used by
 * password, code and Google sign-in.
 */
export function useCompleteSignIn() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);

  return useCallback(
    async (data: { accessToken: string; user: AuthUser }) => {
      // Read first: signing in can unmount a gated page, which closes the modal.
      const { redirect } = useAuthModal.getState();
      setSession({ accessToken: data.accessToken, user: data.user });
      try {
        const me = await apiFetch<AuthUser>("/users/me");
        setSession({
          accessToken: data.accessToken,
          user: { ...data.user, ...me },
        });
      } catch {
        /* role/avatar enrichment is optional */
      }
      useAuthModal.getState().close();
      if (redirect) router.replace(redirect);
    },
    [router, setSession],
  );
}

export function AuthHeading({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="text-center">
      <h2 id="auth-title" className="text-2xl font-bold tracking-tight">
        {title}
      </h2>
      {children ? <p className="mt-2 text-sm text-muted">{children}</p> : null}
    </div>
  );
}

/** A text button styled as a link, for moving between views. */
export function AuthLink({
  className,
  onClick,
  children,
}: {
  className?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "font-semibold text-primary underline-offset-2 hover:underline",
        className,
      )}
    >
      {children}
    </button>
  );
}
