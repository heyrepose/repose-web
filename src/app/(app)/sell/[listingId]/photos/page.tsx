"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PhotoPicker } from "@/components/sell/photo-picker";
import { SellShell } from "@/components/sell/sell-shell";
import { apiFetch, getErrorToastMessage } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";
import {
  saveListingPhotos,
  toListingPhotos,
  type ListingPhoto,
} from "@/lib/listing-photos";

type ListingDetail = {
  images: Array<{ url: string; sortOrder: number }>;
};

export default function SellPhotosPage() {
  const { listingId } = useParams<{ listingId: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [photos, setPhotos] = useState<ListingPhoto[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const { data: listing, isLoading } = useQuery({
    queryKey: ["listing", listingId],
    queryFn: () => apiFetch<ListingDetail>(`/listings/${listingId}`),
  });

  useEffect(() => {
    if (!listing || hydrated) return;
    setPhotos(toListingPhotos(listing.images ?? []));
    setHydrated(true);
  }, [listing, hydrated]);

  async function uploadAndContinue() {
    if (!photos.length) {
      setError("Add at least one photo to continue.");
      return;
    }

    setBusy(true);
    setError(null);
    try {
      await saveListingPhotos(listingId, photos, (id, patch) =>
        setPhotos((list) =>
          list.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        ),
      );
      await queryClient.invalidateQueries({
        queryKey: ["listing", listingId],
      });
      router.push(`/sell/${listingId}/checkout`);
    } catch (e) {
      const message = getErrorToastMessage(e, "Upload failed.");
      setError(message);
      toast("Upload failed.", "error", e);
      setBusy(false);
    }
  }

  if (isLoading) {
    return (
      <div role="status" aria-label="Loading photos" className="grid grid-cols-3 gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="aspect-[4/5] rounded-[12px]" />
        ))}
      </div>
    );
  }

  return (
    <SellShell
      step={4}
      listingId={listingId}
      title="Add photos"
      description="One photo is required; up to 5. More angles help your item sell."
      actions={
        <div className="flex w-full flex-col gap-2">
          {error ? (
            <p className="text-sm font-semibold" role="alert">
              {error}
            </p>
          ) : null}
          <div className="flex gap-3">
            <Link href={`/sell/${listingId}/condition-price`}>
              <Button type="button" variant="outline" disabled={busy}>
                Back
              </Button>
            </Link>
            <Button
              className="flex-1"
              disabled={busy || !photos.length}
              onClick={uploadAndContinue}
            >
              {busy ? <Spinner className="h-4 w-4" /> : null}
              {busy ? "Uploading…" : "Continue to preview"}
            </Button>
          </div>
        </div>
      }
    >
      <PhotoPicker photos={photos} onChange={setPhotos} disabled={busy} />
    </SellShell>
  );
}
