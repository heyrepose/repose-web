"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { apiFetch } from "@/lib/api-client";
import { useAuthModal } from "@/lib/auth-modal";
import { toIdentifier } from "@/lib/phone";
import { AuthHeading, AuthLink } from "./auth-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";

const schema = z.object({
  identifier: z.string().min(3, "Enter your mobile number or email"),
});

type FormValues = z.infer<typeof schema>;

export function ForgotPasswordView() {
  const show = useAuthModal((s) => s.show);
  const { toast } = useToast();
  const [sentToEmail, setSentToEmail] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function onSubmit({ identifier }: FormValues) {
    const value = toIdentifier(identifier);
    try {
      // The API answers identically whether or not the account exists.
      await apiFetch("/auth/password/forgot", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ identifier: value }),
      });
      if (value.includes("@")) {
        setSentToEmail(true);
      } else {
        show("reset", { phone: value });
      }
    } catch (e) {
      toast("Could not start the reset. Try again shortly.", "error", e);
    }
  }

  if (sentToEmail) {
    return (
      <div className="w-full text-center">
        <AuthHeading title="Check your email">
          If an account with a verified email matches, we&apos;ve sent a link to
          reset your password. It expires in 30 minutes.
        </AuthHeading>
        <AuthLink className="mt-4 min-h-[44px] text-sm" onClick={() => show("login")}>
          Back to log in
        </AuthLink>
      </div>
    );
  }

  return (
    <div className="w-full">
      <AuthHeading title="Forgot password">
        Enter your mobile number to get a code by SMS, or your email to get a
        reset link.
      </AuthHeading>
      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="mt-6 flex flex-col gap-4"
      >
        <Input
          label="Mobile number or email"
          placeholder="050 123 4567 or you@example.com"
          autoComplete="username"
          autoCapitalize="none"
          error={errors.identifier?.message}
          {...register("identifier")}
        />
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <Spinner className="h-4 w-4" /> : null}
          Continue
        </Button>
        <AuthLink className="min-h-[44px] text-sm" onClick={() => show("login")}>
          Back to log in
        </AuthLink>
      </form>
    </div>
  );
}
