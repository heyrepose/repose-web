"use client";

import { GoogleLogin } from "@react-oauth/google";
import { apiFetch } from "@/lib/api-client";
import type { AuthUser } from "@/lib/auth-store";
import { useCompleteSignIn } from "./auth-parts";
import { useToast } from "@/components/ui/toast";

export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID ?? "";

/**
 * "Continue with Google". The button hands us a Google ID token; the API verifies it and
 * returns the same session as a normal login (access token in memory, refresh cookie).
 * Renders nothing when no client id is configured.
 */
export function GoogleSignInButton() {
  const completeSignIn = useCompleteSignIn();
  const { toast } = useToast();

  if (!GOOGLE_CLIENT_ID) return null;

  async function onCredential(credential?: string) {
    if (!credential) {
      toast("Google sign-in failed. Try again.", "error");
      return;
    }
    try {
      const data = await apiFetch<{ accessToken: string; user: AuthUser }>(
        "/auth/google",
        {
          method: "POST",
          skipAuth: true,
          body: JSON.stringify({ credential }),
        },
      );
      toast("You're signed in", "success");
      await completeSignIn(data);
    } catch (e) {
      toast("Google sign-in failed. Try again.", "error", e);
    }
  }

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Height is held so the form doesn't jump when Google's button loads */}
      <div className="flex min-h-[44px] items-center">
        <GoogleLogin
          onSuccess={(r) => void onCredential(r.credential)}
          onError={() => toast("Google sign-in failed. Try again.", "error")}
          text="continue_with"
          shape="pill"
          size="large"
          // Google needs a pixel width; shrink it on narrow phones.
          width={String(Math.min(368, window.innerWidth - 40))}
        />
      </div>
      <div className="flex w-full items-center gap-3 text-xs text-muted">
        <span className="h-px flex-1 bg-card-border" />
        or
        <span className="h-px flex-1 bg-card-border" />
      </div>
    </div>
  );
}
