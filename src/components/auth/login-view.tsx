"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ApiError, apiFetch, getErrorToastMessage } from "@/lib/api-client";
import { useAuthModal } from "@/lib/auth-modal";
import type { AuthUser } from "@/lib/auth-store";
import { AuthHeading, AuthLink, useCompleteSignIn } from "./auth-parts";
import { GoogleSignInButton } from "./google-sign-in-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";

const schema = z.object({
  identifier: z.string().min(3, "Enter phone or email"),
  // No length rule here: login must accept whatever the account already has.
  password: z.string().min(1, "Password required"),
});

type FormValues = z.infer<typeof schema>;

/** Seeded buyer from prisma/seed.ts — only used when NODE_ENV=development. */
const DEV_LOGIN_DEFAULTS: FormValues = {
  identifier: "khalid@repose.ae",
  password: "password123",
};

export function LoginView() {
  const show = useAuthModal((s) => s.show);
  const completeSignIn = useCompleteSignIn();
  const { toast } = useToast();
  const [formError, setFormError] = useState<string | null>(null);
  // Set when the password was right but the account's phone was never verified.
  const [verifyPhone, setVerifyPhone] = useState<string | null>(null);
  const [sendingCode, setSendingCode] = useState(false);
  const isDev = process.env.NODE_ENV === "development";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: isDev ? DEV_LOGIN_DEFAULTS : undefined,
  });

  async function sendVerificationCode(phone: string) {
    setSendingCode(true);
    try {
      await apiFetch("/auth/otp/request", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ phone, purpose: "SIGNUP" }),
      });
      toast("Check your phone for a code", "success");
      show("otp", { phone });
    } catch (e) {
      toast("Could not send a code. Try again shortly.", "error", e);
    } finally {
      setSendingCode(false);
    }
  }

  async function onSubmit(values: FormValues) {
    setFormError(null);
    try {
      const data = await apiFetch<{
        accessToken: string;
        user: AuthUser;
      }>("/auth/login", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify(values),
      });
      toast("Welcome back", "success");
      await completeSignIn(data);
    } catch (e) {
      if (e instanceof ApiError && e.errorCode === "AUTH_PHONE_NOT_VERIFIED") {
        // Password was correct, so it's safe to continue into phone verification.
        if (!values.identifier.includes("@")) {
          await sendVerificationCode(values.identifier.trim());
          return;
        }
        setVerifyPhone("");
        setFormError(
          "Your phone number isn't verified yet. Enter it to get a verification code.",
        );
        return;
      }
      const message = getErrorToastMessage(e, "Login failed. Try again.");
      setFormError(message);
      toast("Login failed. Try again.", "error", e);
    }
  }

  return (
    <div className="w-full">
      <AuthHeading title="Welcome back">
        New here?{" "}
        <AuthLink onClick={() => show("signup")}>Create an account</AuthLink>
      </AuthHeading>

      {isDev ? (
        <p className="mt-4 rounded-card bg-tint px-4 py-3 text-xs text-primary">
          Demo account filled in for you — just press <strong>Log in</strong>.
        </p>
      ) : null}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-6 flex flex-col gap-4"
      >
        <Input
          label="Phone or email"
          placeholder="you@example.com or +971…"
          autoComplete="username"
          error={errors.identifier?.message}
          {...register("identifier")}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />
        {formError ? <p className="text-sm text-muted">{formError}</p> : null}
        {verifyPhone !== null ? (
          <div className="flex flex-col gap-3 rounded-card border border-card-border bg-tint p-3">
            <Input
              label="Phone number"
              placeholder="+971…"
              inputMode="tel"
              autoComplete="tel"
              value={verifyPhone}
              onChange={(e) => setVerifyPhone(e.target.value)}
            />
            <Button
              type="button"
              variant="outline"
              disabled={sendingCode || verifyPhone.trim().length < 6}
              onClick={() => void sendVerificationCode(verifyPhone.trim())}
            >
              {sendingCode ? <Spinner className="h-4 w-4" /> : null}
              Send verification code
            </Button>
          </div>
        ) : null}
        <AuthLink
          className="-mt-2 self-end py-2 text-sm"
          onClick={() => show("forgot")}
        >
          Forgot password?
        </AuthLink>
        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? <Spinner className="h-4 w-4" /> : null}
          Log in
        </Button>
      </form>

      <div className="mt-6">
        <GoogleSignInButton />
      </div>
    </div>
  );
}
