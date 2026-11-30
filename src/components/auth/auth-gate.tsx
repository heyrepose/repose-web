"use client";

import { Lock } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { useAuthModal } from "@/lib/auth-modal";
import { Button } from "@/components/ui/button";

/**
 * Stands in for a members-only page. Opens the login modal on arrival, and keeps a way to
 * reopen it if the visitor closes it.
 */
export function AuthGate() {
  const open = useAuthModal((s) => s.open);
  const close = useAuthModal((s) => s.close);

  useEffect(() => {
    if (!useAuthModal.getState().signingOut) open("login");
    // Unmounting means they signed in or went elsewhere.
    return close;
  }, [open, close]);

  return (
    <div className="mx-auto flex min-h-[40vh] max-w-sm flex-col items-center justify-center gap-4 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-accent-soft text-primary">
        <Lock className="h-6 w-6" strokeWidth={1.75} />
      </span>
      <div>
        <h1 className="text-xl font-bold">Log in to continue</h1>
        <p className="mt-1 text-sm text-muted">
          You need an account to see this page.
        </p>
      </div>
      <Button className="w-full" onClick={() => open("login")}>
        Log in
      </Button>
      <Button
        variant="outline"
        className="w-full"
        onClick={() => open("signup")}
      >
        Create an account
      </Button>
      <Link
        href="/"
        className="py-2 text-sm font-semibold text-primary underline-offset-2 hover:underline"
      >
        Back to home
      </Link>
    </div>
  );
}
