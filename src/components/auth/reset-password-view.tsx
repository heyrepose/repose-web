"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { apiFetch } from "@/lib/api-client";
import { useAuthModal } from "@/lib/auth-modal";
import { useAuthStore } from "@/lib/auth-store";
import {
  AuthHeading,
  AuthLink,
  FormError,
  PASSWORD_HINT,
  ResendCode,
  authErrorMessage,
  passwordRule,
} from "./auth-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";

const schema = z
  .object({
    code: z.string().optional(),
    newPassword: passwordRule,
    confirm: z.string(),
  })
  .refine((v) => v.newPassword === v.confirm, {
    message: "Passwords don't match",
    path: ["confirm"],
  });

type FormValues = z.infer<typeof schema>;

export function ResetPasswordView({
  token,
  phone,
}: {
  token: string | null;
  phone: string | null;
}) {
  const show = useAuthModal((s) => s.show);
  const clearSession = useAuthStore((s) => s.clearSession);
  const { toast } = useToast();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  if (!token && !phone) {
    return (
      <p className="text-center text-sm text-muted">
        This reset link is incomplete.{" "}
        <AuthLink onClick={() => show("forgot")}>Start again</AuthLink>
      </p>
    );
  }

  async function onSubmit(values: FormValues) {
    setFormError(null);
    if (!token && !/^\d{6}$/.test(values.code ?? "")) {
      setError("code", { message: "Enter the 6-digit code" });
      return;
    }
    try {
      await apiFetch("/auth/password/reset", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify(
          token
            ? { token, newPassword: values.newPassword }
            : { phone, code: values.code, newPassword: values.newPassword },
        ),
      });
      toast("Password updated — log in with your new password", "success");
      // The API ends every session on reset, so drop the local one too.
      clearSession();
      show("login");
    } catch (e) {
      setFormError(authErrorMessage(e, "Could not reset your password."));
    }
  }

  return (
    <div className="w-full">
      <AuthHeading title="Choose a new password">
        {phone ? (
          <>
            Enter the code sent to {phone}.
            {process.env.NODE_ENV === "development"
              ? " In local development, read it from the API server logs."
              : null}
          </>
        ) : null}
      </AuthHeading>
      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="mt-6 flex flex-col gap-4"
      >
        {!token ? (
          <Input
            label="6-digit code"
            inputMode="numeric"
            autoComplete="one-time-code"
            error={errors.code?.message}
            {...register("code")}
          />
        ) : null}
        <Input
          label="New password"
          type="password"
          autoComplete="new-password"
          hint={PASSWORD_HINT}
          error={errors.newPassword?.message}
          {...register("newPassword")}
        />
        <Input
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          error={errors.confirm?.message}
          {...register("confirm")}
        />
        {formError ? <FormError>{formError}</FormError> : null}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <Spinner className="h-4 w-4" /> : null}
          Update password
        </Button>
      </form>
      {phone && !token ? (
        <ResendCode
          onResend={() =>
            apiFetch("/auth/password/forgot", {
              method: "POST",
              skipAuth: true,
              body: JSON.stringify({ identifier: phone }),
            })
          }
        />
      ) : null}
    </div>
  );
}
