"use client";

import { useState } from "react";
import { ApiError, apiFetch } from "@/lib/api-client";
import { useAuthModal, type OtpPurpose } from "@/lib/auth-modal";
import type { AuthUser } from "@/lib/auth-store";
import {
  AuthHeading,
  AuthLink,
  FormError,
  ResendCode,
  authErrorMessage,
  useCompleteSignIn,
} from "./auth-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";

export function OtpView({
  phone,
  purpose,
}: {
  phone: string;
  purpose: OtpPurpose;
}) {
  const show = useAuthModal((s) => s.show);
  const completeSignIn = useCompleteSignIn();
  const { toast } = useToast();
  const [code, setCode] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  async function verify(value: string) {
    if (verifying) return;
    if (value.length !== 6) {
      setFormError("Enter all 6 digits.");
      return;
    }
    setFormError(null);
    setVerifying(true);
    try {
      const data = await apiFetch<{
        accessToken: string;
        user: AuthUser;
      }>("/auth/otp/verify", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ phone, code: value, purpose }),
      });
      toast("You're signed in", "success");
      await completeSignIn(data);
    } catch (e) {
      setFormError(
        e instanceof ApiError && e.errorCode === "AUTH_INVALID_CREDENTIALS"
          ? "There's no account for this number. Create one first."
          : e instanceof ApiError && e.errorCode === "AUTH_OTP_INVALID"
            ? "That code doesn't match. Check it and try again."
            : authErrorMessage(e, "That code didn't work. Try again."),
      );
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div className="w-full">
      <AuthHeading title="Enter your code">
        We sent a 6-digit code to <span className="text-text">{phone}</span>.
        {process.env.NODE_ENV === "development"
          ? " In local development, read it from the API server logs."
          : null}
      </AuthHeading>

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void verify(code);
        }}
        className="mt-6 flex flex-col gap-4"
      >
        <Input
          label="6-digit code"
          name="code"
          inputMode="numeric"
          className="text-center !text-2xl font-bold tracking-[0.5em]"
          autoComplete="one-time-code"
          value={code}
          onChange={(e) => {
            const next = e.target.value.replace(/\D/g, "").slice(0, 6);
            setCode(next);
            setFormError(null);
            // Typing or pasting the last digit is enough.
            if (next.length === 6 && next !== code) void verify(next);
          }}
        />
        {formError ? <FormError>{formError}</FormError> : null}
        <Button type="submit" disabled={verifying}>
          {verifying ? <Spinner className="h-4 w-4" /> : null}
          Verify
        </Button>
      </form>

      <div className="mt-2 flex flex-col items-center">
        <ResendCode
          onResend={() =>
            apiFetch("/auth/otp/request", {
              method: "POST",
              skipAuth: true,
              body: JSON.stringify({ phone, purpose }),
            })
          }
        />
        <AuthLink
          className="min-h-[44px] text-sm"
          onClick={() => show(purpose === "LOGIN" ? "login" : "signup")}
        >
          Use a different number
        </AuthLink>
      </div>
    </div>
  );
}
