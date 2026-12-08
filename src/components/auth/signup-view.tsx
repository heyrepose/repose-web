"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ApiError, apiFetch } from "@/lib/api-client";
import { useAuthModal } from "@/lib/auth-modal";
import type { AuthUser } from "@/lib/auth-store";
import { isValidPhone, toE164 } from "@/lib/phone";
import {
  AuthHeading,
  AuthLink,
  FormError,
  PASSWORD_HINT,
  SMS_CODE_LOGIN_ENABLED,
  authErrorMessage,
  passwordRule,
  useCompleteSignIn,
} from "./auth-parts";
import { GoogleSignInButton } from "./google-sign-in-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";

const schema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Enter your name")
      .max(80, "Use 80 characters or fewer"),
    phone: z
      .string()
      .refine(
        (v) => !v.trim() || isValidPhone(v),
        "Enter a valid mobile number, like 050 123 4567",
      ),
    email: z
      .string()
      .trim()
      .email("Enter a valid email, like you@example.com")
      .or(z.literal("")),
    password: passwordRule.or(z.literal("")),
  })
  .superRefine((v, ctx) => {
    if (!v.phone.trim() && !v.email) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["phone"],
        message: "Enter a mobile number or an email",
      });
    }
    // A password is optional only if a texted code can be used to log in.
    const canUseCode = SMS_CODE_LOGIN_ENABLED && Boolean(v.phone.trim());
    if (!canUseCode && !v.password) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["password"],
        message: "Set a password",
      });
    }
  });

type FormValues = z.infer<typeof schema>;

export function SignupView() {
  const show = useAuthModal((s) => s.show);
  const completeSignIn = useCompleteSignIn();
  const { toast } = useToast();
  const [formError, setFormError] = useState<string | null>(null);
  const [taken, setTaken] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: "", phone: "", email: "", password: "" },
  });
  const hasPhone = Boolean(watch("phone").trim());

  async function onSubmit(values: FormValues) {
    setFormError(null);
    setTaken(false);
    const phone = values.phone.trim() ? toE164(values.phone) : "";
    const { email, password, fullName } = values;
    try {
      await apiFetch("/auth/signup", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({
          fullName,
          ...(phone && { phone }),
          ...(email && { email }),
          ...(password && { password }),
        }),
      });
    } catch (e) {
      setTaken(
        e instanceof ApiError &&
          ["AUTH_PHONE_TAKEN", "AUTH_EMAIL_TAKEN"].includes(e.errorCode),
      );
      setFormError(authErrorMessage(e, "Could not sign up. Try again."));
      return;
    }

    if (phone) {
      // The API already sent the verification code as part of signup; requesting another
      // here would hit its 60-second resend limit.
      show("otp", { phone, purpose: "SIGNUP" });
      return;
    }
    // Email accounts can be used straight away, so sign them in.
    try {
      const data = await apiFetch<{ accessToken: string; user: AuthUser }>(
        "/auth/login",
        {
          method: "POST",
          skipAuth: true,
          body: JSON.stringify({ identifier: email, password }),
        },
      );
      toast("Account created. Check your email to verify it.", "success");
      await completeSignIn(data);
    } catch {
      toast("Account created. Log in to continue.", "success");
      show("login");
    }
  }

  return (
    <div className="w-full">
      <AuthHeading title="Create your account">
        Already have one?{" "}
        <AuthLink onClick={() => show("login")}>Log in</AuthLink>
      </AuthHeading>

      <div className="mt-6">
        <GoogleSignInButton />
      </div>

      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="mt-4 flex flex-col gap-4"
      >
        <Input
          label="Full name"
          placeholder="Your name"
          autoComplete="name"
          error={errors.fullName?.message}
          {...register("fullName")}
        />
        <Input
          label="Mobile number"
          type="tel"
          autoComplete="tel"
          placeholder="050 123 4567"
          hint="We'll text you a code. You can use an email instead."
          error={errors.phone?.message}
          {...register("phone")}
        />
        <Input
          label={hasPhone ? "Email (optional)" : "Email"}
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <Input
          label={
            SMS_CODE_LOGIN_ENABLED && hasPhone
              ? "Password (optional)"
              : "Password"
          }
          type="password"
          autoComplete="new-password"
          hint={PASSWORD_HINT}
          error={errors.password?.message}
          {...register("password")}
        />
        {formError ? (
          <FormError>
            {formError.replace(/\.$/, "")}.{" "}
            {taken ? (
              <AuthLink onClick={() => show("login")}>Log in instead</AuthLink>
            ) : null}
          </FormError>
        ) : null}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <Spinner className="h-4 w-4" /> : null}
          Create account
        </Button>
      </form>
    </div>
  );
}
