"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { z } from "zod";
import { ApiError, apiFetch } from "@/lib/api-client";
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

/**
 * "Text me a code instead" is on hold until there is an SMS provider. While it
 * is off, signup requires a password, which is then the only way back in.
 */
export const SMS_CODE_LOGIN_ENABLED = false;

/** Same rule the API applies to new passwords. */
export const PASSWORD_HINT = "At least 8 characters, with a letter and a number";
export const passwordRule = z
  .string()
  .max(72, "Use 72 characters or fewer")
  .regex(/^(?=.*[A-Za-z])(?=.*\d).{8,}$/, PASSWORD_HINT);

/** The API's message, without the debugging detail that toasts add in development. */
export function authErrorMessage(error: unknown, fallback: string) {
  return error instanceof ApiError ? error.message : fallback;
}

export function FormError({ children }: { children: ReactNode }) {
  return (
    <div
      role="alert"
      className="rounded-card border border-text bg-surface px-4 py-3 text-sm text-text"
    >
      {children}
    </div>
  );
}

const RESEND_SECONDS = 60; // The API allows one code per phone per minute.

/** "Resend code" with a countdown. A code has just been sent when this appears. */
export function ResendCode({ onResend }: { onResend: () => Promise<unknown> }) {
  const [left, setLeft] = useState(RESEND_SECONDS);
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (left <= 0) return;
    const timer = window.setTimeout(() => setLeft(left - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [left]);

  async function resend() {
    setStatus("");
    try {
      await onResend();
      setStatus("A new code is on its way.");
      setLeft(RESEND_SECONDS);
    } catch (e) {
      setStatus(authErrorMessage(e, "Could not send a code. Try again."));
    }
  }

  return (
    <div className="text-center text-sm">
      {left > 0 ? (
        <p className="flex min-h-[44px] items-center justify-center text-muted">
          Resend code in {left}s
        </p>
      ) : (
        <AuthLink className="min-h-[44px]" onClick={() => void resend()}>
          Resend code
        </AuthLink>
      )}
      <p aria-live="polite" className="text-muted">
        {status}
      </p>
    </div>
  );
}
