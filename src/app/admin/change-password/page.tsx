"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";
import { ApiError, apiFetch, staffSignOut } from "@/lib/api-client";
import { useStaffSession, type StaffProfile } from "@/lib/staff-session";

export default function ChangePasswordPage() {
  const router = useRouter();
  const { toast } = useToast();
  const staff = useStaffSession((s) => s.staff);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [repeat, setRepeat] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!staff) return null;
  const forced = staff.mustChangePassword;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (next.length < 8 || !/[A-Za-z]/.test(next) || !/\d/.test(next)) {
      return setError(
        "Use at least 8 characters, with a letter and a number.",
      );
    }
    if (next !== repeat) return setError("The new passwords don't match.");
    setBusy(true);
    setError(null);
    try {
      const session = await apiFetch<{
        accessToken: string;
        staff: StaffProfile;
      }>("/admin/auth/change-password", {
        method: "POST",
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      });
      useStaffSession.getState().setSession(session);
      toast("Password changed", "success");
      router.replace("/admin");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not change the password.",
      );
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-primary px-4 py-8">
      <form
        onSubmit={submit}
        noValidate
        className="flex w-full max-w-sm flex-col gap-4 rounded-card bg-surface p-6 shadow-card"
      >
        <div>
          <h1 className="text-xl font-bold">
            {forced ? "Choose your password" : "Change password"}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {forced
              ? "Replace the temporary password before you continue."
              : "You will stay signed in here and be signed out elsewhere."}
          </p>
        </div>
        <Input
          label={forced ? "Temporary password" : "Current password"}
          type="password"
          name="current"
          autoComplete="current-password"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
        />
        <Input
          label="New password"
          type="password"
          name="next"
          autoComplete="new-password"
          value={next}
          onChange={(e) => setNext(e.target.value)}
        />
        <Input
          label="Repeat new password"
          type="password"
          name="repeat"
          autoComplete="new-password"
          value={repeat}
          onChange={(e) => setRepeat(e.target.value)}
        />
        {error ? (
          <p className="text-sm font-semibold" role="alert">
            {error}
          </p>
        ) : null}
        <Button type="submit" disabled={busy || !current || !next}>
          {busy ? <Spinner className="h-4 w-4" /> : null}
          Save password
        </Button>
        {forced ? (
          <button
            type="button"
            onClick={() =>
              void staffSignOut().then(() => router.replace("/admin/login"))
            }
            className="min-h-[44px] text-sm font-semibold text-primary"
          >
            Log out
          </button>
        ) : (
          <Link
            href="/admin"
            className="flex min-h-[44px] items-center justify-center text-sm font-semibold text-primary"
          >
            Cancel
          </Link>
        )}
      </form>
    </main>
  );
}
