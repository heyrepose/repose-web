"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { apiFetch, getErrorToastMessage } from "@/lib/api-client";
import type { AuthUser } from "@/lib/auth-store";
import { AuthHeading, useCompleteSignIn } from "./auth-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";

const schema = z.object({
  code: z.string().length(6, "Enter the 6-digit code"),
});

type FormValues = z.infer<typeof schema>;

export function OtpView({ phone }: { phone: string }) {
  const completeSignIn = useCompleteSignIn();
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
      const data = await apiFetch<{
        accessToken: string;
        user: AuthUser;
      }>("/auth/otp/verify", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({
          phone,
          code: values.code,
          purpose: "SIGNUP",
        }),
      });
      toast("You're signed in", "success");
      await completeSignIn(data);
    } catch (e) {
      const message = getErrorToastMessage(e, "Invalid code. Try again.");
      setFormError(message);
      toast("Invalid code. Try again.", "error", e);
    }
  }

  return (
    <div className="w-full">
      <AuthHeading title="Verify your phone">
        Enter the code sent to {phone}.
        {process.env.NODE_ENV === "development"
          ? " In local development, read it from the API server logs."
          : null}
      </AuthHeading>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-6 flex flex-col gap-4"
      >
        <Input
          label="6-digit code"
          inputMode="numeric"
          maxLength={6}
          className="text-center text-xl font-bold tracking-[0.5em]"
          autoComplete="one-time-code"
          error={errors.code?.message}
          {...register("code")}
        />
        {formError ? <p className="text-sm text-muted">{formError}</p> : null}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <Spinner className="h-4 w-4" /> : null}
          Verify
        </Button>
      </form>
    </div>
  );
}
