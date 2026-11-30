"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { apiFetch, getErrorToastMessage } from "@/lib/api-client";
import { useAuthModal } from "@/lib/auth-modal";
import { AuthHeading, AuthLink } from "./auth-parts";
import { GoogleSignInButton } from "./google-sign-in-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";

const schema = z
  .object({
    fullName: z.string().min(2).max(80),
    phone: z.string().optional(),
    email: z.string().email().optional().or(z.literal("")),
    password: z
      .string()
      .max(72)
      .regex(
        /^(?=.*[A-Za-z])(?=.*\d).{8,}$/,
        "At least 8 characters with a letter and a number",
      )
      .optional()
      .or(z.literal("")),
  })
  .refine((v) => Boolean(v.phone?.trim() || v.email?.trim()), {
    message: "Phone or email is required",
    path: ["phone"],
  });

type FormValues = z.infer<typeof schema>;

export function SignupView() {
  const show = useAuthModal((s) => s.show);
  const { toast } = useToast();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function onSubmit(values: FormValues) {
    setFormError(null);
    try {
      const body: Record<string, string> = {
        fullName: values.fullName,
      };
      if (values.phone?.trim()) body.phone = values.phone.trim();
      if (values.email?.trim()) body.email = values.email.trim();
      if (values.password?.trim()) body.password = values.password.trim();

      await apiFetch<{ userId: string; phoneVerificationRequired?: boolean }>(
        "/auth/signup",
        {
          method: "POST",
          skipAuth: true,
          body: JSON.stringify(body),
        },
      );

      const phone = values.phone?.trim();
      if (phone) {
        // The API already sent the verification code as part of signup; requesting another
        // here would hit its 60-second resend limit.
        toast("Check your phone for a code", "success");
        show("otp", { phone });
      } else {
        toast(
          "Account created — check your email to verify it, then log in",
          "success",
        );
        show("login");
      }
    } catch (e) {
      const message = getErrorToastMessage(e, "Signup failed. Try again.");
      setFormError(message);
      toast("Signup failed. Try again.", "error", e);
    }
  }

  return (
    <div className="w-full">
      <AuthHeading title="Create your account">
        Already have one?{" "}
        <AuthLink onClick={() => show("login")}>Log in</AuthLink>
      </AuthHeading>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-6 flex flex-col gap-4"
      >
        <Input
          label="Full name"
          placeholder="Your name"
          autoComplete="name"
          error={errors.fullName?.message}
          {...register("fullName")}
        />
        <Input
          label="Phone"
          inputMode="tel"
          autoComplete="tel"
          placeholder="+971…"
          error={errors.phone?.message}
          {...register("phone")}
        />
        <Input
          label="Email (optional)"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <Input
          label="Password (optional)"
          type="password"
          autoComplete="new-password"
          placeholder="8+ characters, a letter and a number"
          error={errors.password?.message}
          {...register("password")}
        />
        {formError ? <p className="text-sm text-muted">{formError}</p> : null}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <Spinner className="h-4 w-4" /> : null}
          Create account
        </Button>
      </form>

      <div className="mt-6">
        <GoogleSignInButton />
      </div>
    </div>
  );
}
