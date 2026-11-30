"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { safeRedirect, useAuthModal, type AuthView } from "@/lib/auth-modal";
import { useAuth } from "@/lib/hooks";
import { Spinner } from "@/components/ui/spinner";

function OpenAuth({ view }: { view: AuthView }) {
  const router = useRouter();
  const params = useSearchParams();
  const { hydrated, isAuthenticated } = useAuth();
  const open = useAuthModal((s) => s.open);

  useEffect(() => {
    if (!hydrated) return;
    const redirect = params.get("redirect");
    if (isAuthenticated && (view === "login" || view === "signup")) {
      router.replace(safeRedirect(redirect) ?? "/");
      return;
    }
    const phone = params.get("phone");
    open(view === "otp" && !phone ? "signup" : view, {
      redirect,
      phone,
      token: params.get("token"),
    });
    router.replace("/");
  }, [hydrated, isAuthenticated, view, params, open, router]);

  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <Spinner />
    </div>
  );
}

/** Keeps /login, /signup and emailed reset links working by opening the modal. */
export function AuthRoute({ view }: { view: AuthView }) {
  return (
    <Suspense fallback={<Spinner />}>
      <OpenAuth view={view} />
    </Suspense>
  );
}
