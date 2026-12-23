"use client";

import { FormSkeleton } from "@/components/ui/page-skeletons";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, CheckCircle2, Circle } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import {
  ListingPreview,
  type PreviewSeller,
} from "@/components/sell/listing-preview";
import { PublishSuccess } from "@/components/sell/publish-success";
import { EarningsSummary, SellShell } from "@/components/sell/sell-shell";
import { Button } from "@/components/ui/button";
import { LoadError } from "@/components/ui/loading";
import { Spinner } from "@/components/ui/spinner";
import { apiFetch, getErrorToastMessage } from "@/lib/api-client";
import { earnings, useDraftListing } from "@/lib/sell";
import { cn } from "@/lib/utils";

type Check = {
  label: string;
  done: boolean;
  /** Optional items improve a listing but don't block publishing. */
  optional?: boolean;
  step: string;
};

function Checklist({ listingId, checks }: { listingId: string; checks: Check[] }) {
  return (
    <div className="rounded-[20px] bg-bg p-5">
      <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
        Before you publish
      </h2>
      <ul className="mt-2">
        {checks.map((check) => {
          const missing = !check.done && !check.optional;
          const Icon = check.done
            ? CheckCircle2
            : missing
              ? AlertCircle
              : Circle;
          return (
            <li
              key={check.label}
              className="flex min-h-[40px] items-center gap-2.5 text-sm"
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0",
                  check.done ? "text-primary" : "text-muted",
                  missing && "text-text",
                )}
                aria-hidden
              />
              <span className={cn("min-w-0 flex-1", missing && "font-bold")}>
                {check.label}
                <span className="sr-only">
                  {check.done ? " added" : " not added"}
                </span>
                {!check.done && check.optional ? (
                  <span className="text-muted"> (recommended)</span>
                ) : null}
              </span>
              {!check.done ? (
                <Link
                  href={`/sell/${listingId}/${check.step}?from=preview`}
                  className="inline-flex min-h-[40px] items-center px-1 text-xs font-bold text-primary hover:underline"
                >
                  Add
                </Link>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Final selling step: see the listing as buyers will, then publish it. */
export default function SellPublishPage() {
  const { listingId } = useParams<{ listingId: string }>();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    data: listing,
    isLoading,
    refetch,
  } = useDraftListing(listingId);

  const { data: seller } = useQuery({
    queryKey: ["me-preview"],
    queryFn: () => apiFetch<PreviewSeller>("/users/me"),
  });

  const { data: wallet } = useQuery({
    queryKey: ["wallet"],
    queryFn: () => apiFetch<{ onboardingComplete: boolean }>("/wallet"),
  });
  const needsPayoutSetup = wallet?.onboardingComplete === false;

  async function publish() {
    if (!listing?.condition || !listing.priceAed) return;
    setError(null);
    setBusy(true);
    try {
      await apiFetch(`/listings/${listingId}/publish`, {
        method: "PATCH",
        body: JSON.stringify({
          condition: listing.condition,
          priceAed: listing.priceAed,
        }),
      });
      void queryClient.invalidateQueries({ queryKey: ["my-listings"] });
      await refetch();
      window.scrollTo({ top: 0 });
    } catch (e) {
      setError(getErrorToastMessage(e, "Could not publish your listing."));
    } finally {
      setBusy(false);
    }
  }

  if (isLoading) return <FormSkeleton fields={3} />;
  if (!listing) {
    return (
      <LoadError
        message="Could not load your listing."
        onRetry={() => void refetch()}
      />
    );
  }

  if (listing.status === "ACTIVE") {
    return (
      <PublishSuccess listing={listing} needsPayoutSetup={needsPayoutSetup} />
    );
  }

  const photos = listing.images.length;
  const checks: Check[] = [
    {
      label: photos ? `${photos} ${photos === 1 ? "photo" : "photos"}` : "A photo",
      done: photos > 0,
      step: "photos",
    },
    { label: "Title", done: Boolean(listing.title), step: "details" },
    {
      label: "Condition",
      done: Boolean(listing.condition),
      step: "condition-price",
    },
    { label: "Price", done: Boolean(listing.priceAed), step: "condition-price" },
    {
      label: "3 or more photos",
      done: photos >= 3,
      optional: true,
      step: "photos",
    },
    {
      label: "Brand",
      done: Boolean(listing.brand),
      optional: true,
      step: "details",
    },
    {
      label: "Size",
      done: Boolean(listing.size),
      optional: true,
      step: "details",
    },
    {
      label: "Description",
      done: Boolean(listing.description?.trim()),
      optional: true,
      step: "details",
    },
  ];
  const missing = checks.filter((c) => !c.done && !c.optional);

  return (
    <SellShell
      step={5}
      listingId={listingId}
      wide
      actionsBeside
      title="Preview and publish"
      description="This is how buyers will see your item. Check it, then publish."
      aside={
        <>
          <Checklist listingId={listingId} checks={checks} />
          <EarningsSummary amounts={earnings(listing.priceAed)} />
          {needsPayoutSetup ? (
            <p className="rounded-[20px] bg-tint p-5 text-sm">
              You can publish now. Before shipping a sold item,{" "}
              <Link
                href="/profile/wallet"
                className="font-bold text-primary underline"
              >
                set up payouts
              </Link>
              .
            </p>
          ) : null}
          <p className="text-xs text-muted">
            After publishing you can still edit or unpublish your listing from My
            listings.
          </p>
        </>
      }
      actions={
        <div className="flex w-full flex-col gap-2">
          {error ? (
            <p className="text-sm font-semibold" role="alert">
              {error}
            </p>
          ) : missing.length ? (
            <p className="text-sm text-muted" role="status">
              Still needed:{" "}
              {missing.map((c) => c.label.toLowerCase()).join(", ")}.
            </p>
          ) : null}
          <div className="flex gap-3">
            <Link href={`/sell/${listingId}/photos`}>
              <Button type="button" variant="outline">
                Back
              </Button>
            </Link>
            <Button
              className="flex-1"
              disabled={busy || missing.length > 0}
              onClick={publish}
            >
              {busy ? <Spinner className="h-4 w-4" /> : null}
              {busy ? "Publishing…" : "Publish listing"}
            </Button>
          </div>
          <p className="hidden text-center text-xs text-muted lg:block">
            Saved as a draft until you publish.
          </p>
        </div>
      }
    >
      <ListingPreview listing={listing} seller={seller} />
    </SellShell>
  );
}
