"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { ApiError, apiFetch } from "@/lib/api-client";
import { useStaffSession, type StaffProfile } from "@/lib/staff-session";

/** Only ever return to a page inside the panel. */
function destination(): string {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && /^\/admin(\/[\w/-]*)?$/.test(next) && next !== "/admin/login"
    ? next
    : "/admin";
}

export default function AdminLoginPage() {
  const router = useRouter();
  const accessToken = useStaffSession((s) => s.accessToken);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (accessToken) router.replace(destination());
  }, [accessToken, router]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password) {
      return setError("Enter your work email and password.");
    }
    setBusy(true);
    setError(null);
    try {
      const session = await apiFetch<{
        accessToken: string;
        staff: StaffProfile;
      }>("/admin/auth/login", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ email: email.trim(), password }),
      });
      useStaffSession.getState().setSession(session);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.statusCode === 401
            ? "That email and password don't match a staff account."
            : err.message
          : "Could not sign in. Check your connection.",
      );
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-primary px-4">
      <form
        onSubmit={submit}
        noValidate
        className="flex w-full max-w-sm flex-col gap-4 rounded-card bg-surface p-6 shadow-card"
      >
        <div>
          <p>
            <span className="font-brand text-3xl text-primary">Repose</span>
            <span className="ml-2 text-xs font-bold uppercase tracking-widest text-muted">
              Admin
            </span>
          </p>
          <h1 className="mt-4 text-xl font-bold">Staff sign in</h1>
          <p className="mt-1 text-sm text-muted">
            For Repose employees. Buyers and sellers sign in on the shop.
          </p>
        </div>
        <Input
          label="Work email"
          type="email"
          name="email"
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          label="Password"
          type="password"
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error ? (
          <p className="text-sm font-semibold" role="alert">
            {error}
          </p>
        ) : null}
        <Button type="submit" disabled={busy}>
          {busy ? <Spinner className="h-4 w-4" /> : null}
          Sign in
        </Button>
        <p className="text-xs text-muted">
          Forgotten your password? Ask a Super Admin to reset it.
        </p>
      </form>
    </main>
  );
}
