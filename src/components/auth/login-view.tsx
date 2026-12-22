"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ApiError, apiFetch } from "@/lib/api-client";
import { useAuthModal } from "@/lib/auth-modal";
import type { AuthUser } from "@/lib/auth-store";
import { isValidPhone, toE164, toIdentifier } from "@/lib/phone";
import {
  AuthHeading,
  AuthLink,
  FormError,
  SMS_CODE_LOGIN_ENABLED,
  authErrorMessage,
  useCompleteSignIn,
} from "./auth-parts";
import { GoogleSignInButton } from "./google-sign-in-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";

const schema = z.object({
  identifier: z.string().min(3, "Enter your mobile number or email"),
  // No length rule here: login must accept whatever the account already has.
  password: z.string().min(1, "Enter your password"),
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
  const isDemo = isDev || process.env.DEMO_MODE === "true";

  const {
    register,
    handleSubmit,
    getValues,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: isDemo ? DEV_LOGIN_DEFAULTS : undefined,
  });

  /** Texts a code and moves to the code screen. */
  async function sendCode(phone: string, purpose: "SIGNUP" | "LOGIN") {
    setSendingCode(true);
    setFormError(null);
    try {
      await apiFetch("/auth/otp/request", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ phone, purpose }),
      });
      show("otp", { phone, purpose });
    } catch (e) {
      // A code sent in the last minute is still valid.
      if (e instanceof ApiError && e.errorCode === "AUTH_OTP_RATE_LIMITED") {
        show("otp", { phone, purpose });
        return;
      }
      setFormError(authErrorMessage(e, "Could not send a code. Try again."));
    } finally {
      setSendingCode(false);
    }
  }

  /** For accounts that signed up with a phone number and never set a password. */
  function logInWithCode() {
    const value = getValues("identifier") ?? "";
    if (value.includes("@") || !isValidPhone(value)) {
      setError(
        "identifier",
        { message: "Enter your mobile number to get a code" },
        { shouldFocus: true },
      );
      return;
    }
    void sendCode(toE164(value), "LOGIN");
  }

  async function onSubmit(values: FormValues) {
    setFormError(null);
    const identifier = toIdentifier(values.identifier);
    try {
      const data = await apiFetch<{
        accessToken: string;
        user: AuthUser;
      }>("/auth/login", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ identifier, password: values.password }),
      });
      toast("Welcome back", "success");
      await completeSignIn(data);
    } catch (e) {
      if (e instanceof ApiError && e.errorCode === "AUTH_PHONE_NOT_VERIFIED") {
        // Password was correct, so it's safe to continue into phone verification.
        if (!identifier.includes("@")) {
          await sendCode(identifier, "SIGNUP");
          return;
        }
        setVerifyPhone("");
        setFormError(
          "Your phone number isn't verified yet. Enter it to get a verification code.",
        );
        return;
      }
      setFormError(
        e instanceof ApiError && e.errorCode === "AUTH_INVALID_CREDENTIALS"
          ? "Those details don't match. Check them, or reset your password."
          : authErrorMessage(e, "Could not log in. Try again."),
      );
    }
  }

  return (
    <div className="w-full">
      <AuthHeading title="Welcome back">
        New here?{" "}
        <AuthLink onClick={() => show("signup")}>Create an account</AuthLink>
      </AuthHeading>

      <div className="mt-6">
        <GoogleSignInButton />
      </div>

      {isDemo ? (
        <p className="mt-4 rounded-card bg-tint px-4 py-3 text-xs text-primary">
          Demo account filled in for you. Just press <strong>Log in</strong>.
        </p>
      ) : null}
      {isDemo ? (
        <div className="mt-2 rounded-card bg-tint px-4 py-3 text-xs text-primary">
          <p className="font-semibold">Test accounts (password: password123)</p>
          <p>Buyers: khalid@repose.ae, sara@repose.ae</p>
          <p>Sellers: amara@repose.ae, noura@repose.ae</p>
        </div>
      ) : null}

      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="mt-4 flex flex-col gap-4"
      >
        <Input
          label="Mobile number or email"
          placeholder="050 123 4567 or you@example.com"
          autoComplete="username"
          autoCapitalize="none"
          error={errors.identifier?.message}
          {...register("identifier")}
        />
        <div>
          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register("password")}
          />
          <div className="flex justify-end">
            <AuthLink
              className="min-h-[44px] text-sm"
              onClick={() => show("forgot")}
            >
              Forgot password?
            </AuthLink>
          </div>
        </div>
        {formError ? <FormError>{formError}</FormError> : null}
        {verifyPhone !== null ? (
          <div className="flex flex-col gap-3 rounded-card border border-card-border bg-tint p-3">
            <Input
              label="Mobile number"
              placeholder="050 123 4567"
              type="tel"
              autoComplete="tel"
              value={verifyPhone}
              onChange={(e) => setVerifyPhone(e.target.value)}
            />
            <Button
              type="button"
              variant="outline"
              disabled={sendingCode || !isValidPhone(verifyPhone)}
              onClick={() => void sendCode(toE164(verifyPhone), "SIGNUP")}
            >
              Send verification code
            </Button>
          </div>
        ) : null}
        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? <Spinner className="h-4 w-4" /> : null}
          Log in
        </Button>
        {SMS_CODE_LOGIN_ENABLED ? (
          <Button
            type="button"
            variant="outline"
            disabled={sendingCode}
            onClick={logInWithCode}
            className="w-full"
          >
            {sendingCode ? <Spinner className="h-4 w-4" /> : null}
            Text me a code instead
          </Button>
        ) : null}
      </form>
    </div>
  );
}
