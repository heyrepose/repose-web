"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Ban, Flag, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Select } from "@/components/ui/select";
import { Sheet } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { apiFetch } from "@/lib/api-client";
import { useAuth, useRequireAuth } from "@/lib/hooks";
import { USER_REPORT_REASONS } from "@/lib/user-report-reasons";

export type Relationship = {
  isFollowing: boolean;
  isBlocked: boolean;
  hasBlockedYou: boolean;
  followerCount: number;
};

/** Signed-in state between the viewer and a profile (guests get all-false). */
export function useRelationship(userId: string) {
  const { isAuthenticated, hydrated, user } = useAuth();
  return useQuery({
    queryKey: ["relationship", userId],
    queryFn: () => apiFetch<Relationship>(`/users/${userId}/relationship`),
    enabled: hydrated && isAuthenticated && user?.id !== userId,
  });
}

/** Follow button. Shows nothing on your own profile. */
export function FollowButton({ userId }: { userId: string }) {
  const { user } = useAuth();
  const requireAuth = useRequireAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const rel = useRelationship(userId);

  const toggle = useMutation({
    mutationFn: (follow: boolean) =>
      apiFetch<{ isFollowing: boolean; followerCount: number }>(
        `/users/${userId}/follow`,
        { method: follow ? "POST" : "DELETE" },
      ),
    onSuccess: (state) => {
      queryClient.setQueryData<Relationship>(["relationship", userId], (old) => ({
        isBlocked: false,
        hasBlockedYou: false,
        ...old,
        ...state,
      }));
      queryClient.invalidateQueries({ queryKey: ["following-feed"] });
    },
    onError: (e) => toast("Could not update follow", "error", e),
  });

  if (user?.id === userId) return null;
  if (rel.data?.isBlocked || rel.data?.hasBlockedYou) return null;

  const following = rel.data?.isFollowing ?? false;
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        disabled={toggle.isPending}
        aria-pressed={following}
        onClick={() => {
          if (!requireAuth()) return;
          toggle.mutate(!following);
        }}
        className={
          following
            ? "inline-flex h-12 items-center justify-center rounded-pill border-[1.5px] border-primary px-6 text-[15px] font-semibold text-primary transition-colors hover:bg-accent-soft disabled:opacity-60"
            : "inline-flex h-12 items-center justify-center rounded-pill bg-primary px-6 text-[15px] font-semibold text-white transition-transform hover:opacity-95 active:scale-[0.98] disabled:opacity-60"
        }
      >
        {following ? "Following" : "Follow"}
      </button>
    </div>
  );
}

/** Block / report menu for another person's profile. */
export function ProfileSafetyMenu({
  userId,
  name,
}: {
  userId: string;
  name: string;
}) {
  const { user } = useAuth();
  const requireAuth = useRequireAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const rel = useRelationship(userId);
  const [menu, setMenu] = useState(false);
  const [confirmBlock, setConfirmBlock] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState(USER_REPORT_REASONS[0].value);
  const [note, setNote] = useState("");

  const blocked = rel.data?.isBlocked ?? false;

  const block = useMutation({
    mutationFn: (on: boolean) =>
      apiFetch(`/users/${userId}/block`, { method: on ? "POST" : "DELETE" }),
    onSuccess: (_d, on) => {
      toast(on ? `${name} is blocked` : `${name} is unblocked`, "success");
      setConfirmBlock(false);
      queryClient.invalidateQueries({ queryKey: ["relationship", userId] });
      queryClient.invalidateQueries({ queryKey: ["blocks"] });
      queryClient.invalidateQueries({ queryKey: ["following-feed"] });
    },
    onError: (e) => toast("Could not update block", "error", e),
  });

  const report = useMutation({
    mutationFn: () =>
      apiFetch(`/users/${userId}/report`, {
        method: "POST",
        body: JSON.stringify({
          reason: note.trim() ? `${reason}: ${note.trim()}` : reason,
        }),
      }),
    onSuccess: () => {
      toast("Thanks, we received your report", "success");
      setReporting(false);
      setNote("");
    },
    onError: (e) => toast("Could not send report", "error", e),
  });

  if (user?.id === userId) return null;

  const item =
    "flex min-h-[44px] w-full items-center gap-2 px-4 text-left text-sm hover:bg-accent-soft";

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="More actions"
        aria-expanded={menu}
        onClick={() => setMenu((v) => !v)}
        className="flex h-12 w-12 items-center justify-center rounded-full border-[1.5px] border-card-border text-muted transition-colors hover:bg-accent-soft"
      >
        <MoreHorizontal className="h-5 w-5" />
      </button>
      {menu ? (
        <div
          role="menu"
          className="absolute right-0 z-20 mt-2 w-52 overflow-hidden rounded-card border border-card-border bg-surface shadow-lg"
        >
          <button
            type="button"
            role="menuitem"
            className={item}
            onClick={() => {
              setMenu(false);
              if (!requireAuth()) return;
              if (blocked) block.mutate(false);
              else setConfirmBlock(true);
            }}
          >
            <Ban className="h-4 w-4" />
            {blocked ? "Unblock" : "Block"}
          </button>
          <button
            type="button"
            role="menuitem"
            className={item}
            onClick={() => {
              setMenu(false);
              if (!requireAuth()) return;
              setReporting(true);
            }}
          >
            <Flag className="h-4 w-4" />
            Report
          </button>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirmBlock}
        onClose={() => setConfirmBlock(false)}
        onConfirm={() => block.mutate(true)}
        busy={block.isPending}
        destructive
        title={`Block ${name}?`}
        description="Neither of you will be able to message each other or buy each other's items. Orders already in progress carry on. You can unblock anytime in Settings."
        confirmLabel="Block"
      />

      <Sheet
        open={reporting}
        onClose={() => setReporting(false)}
        title={`Report ${name}`}
        footer={
          <Button
            className="w-full"
            disabled={report.isPending}
            onClick={() => report.mutate()}
          >
            Submit report
          </Button>
        }
      >
        <div className="flex flex-col gap-3">
          <Select
            label="Reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            options={USER_REPORT_REASONS}
          />
          <Textarea
            label="Details (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
          />
        </div>
      </Sheet>
    </div>
  );
}
