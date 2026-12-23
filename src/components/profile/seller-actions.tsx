"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Check, Share2 } from "lucide-react";
import { useState } from "react";
import { apiFetch } from "@/lib/api-client";
import { copyText } from "@/lib/copy-text";
import { useRequireAuth } from "@/lib/hooks";
import { useToast } from "@/components/ui/toast";
import {
  FollowButton,
  ProfileSafetyMenu,
  useRelationship,
} from "@/components/profile/seller-social";

/** Contact + share row under the seller's bio. */
export function SellerActions({
  sellerId,
  username,
  contactListingId,
  displayName,
}: {
  sellerId: string;
  username: string;
  displayName?: string;
  /** A chat opens about a listing, so the button needs one of theirs. */
  contactListingId: string | null;
}) {
  const requireAuth = useRequireAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const rel = useRelationship(sellerId);
  const blockedEitherWay = Boolean(rel.data?.isBlocked || rel.data?.hasBlockedYou);

  const contact = useMutation({
    mutationFn: () =>
      apiFetch<{ id: string }>("/conversations", {
        method: "POST",
        body: JSON.stringify({ listingId: contactListingId, sellerId }),
      }),
    onSuccess: (conv) => router.push(`/messages/${conv.id}`),
    onError: (e) => toast("Could not start chat", "error", e),
  });

  async function share() {
    const url = `${window.location.origin}/seller/${username}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `@${username} on Repose`, url });
        return;
      } catch {
        /* dismissed: nothing to do */
      }
    }
    if (await copyText(url)) {
      setCopied(true);
      toast("Profile link copied", "success");
      window.setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div className="flex flex-col gap-3">
    <FollowButton userId={sellerId} />
    <div className="flex items-center gap-3">
      {contactListingId && !blockedEitherWay ? (
        <button
          type="button"
          disabled={contact.isPending}
          onClick={() => {
            if (!requireAuth()) return;
            contact.mutate();
          }}
          className="inline-flex h-12 flex-1 items-center justify-center rounded-pill bg-primary px-6 text-[15px] font-semibold text-white transition-transform hover:opacity-95 active:scale-[0.98] disabled:opacity-60"
        >
          Contact seller
        </button>
      ) : null}
      <button
        type="button"
        onClick={share}
        aria-label="Share profile"
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-[1.5px] border-primary text-primary transition-colors hover:bg-accent-soft"
      >
        {copied ? <Check className="h-5 w-5" /> : <Share2 className="h-5 w-5" />}
      </button>
      <ProfileSafetyMenu userId={sellerId} name={displayName ?? `@${username}`} />
    </div>
    </div>
  );
}
