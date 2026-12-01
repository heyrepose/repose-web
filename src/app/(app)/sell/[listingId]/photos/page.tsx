"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PhotoPicker } from "@/components/sell/photo-picker";
import { apiFetch, getErrorToastMessage } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";
import {
  saveListingPhotos,
  toListingPhotos,
  type ListingPhoto,
} from "@/lib/listing-photos";
import { PageLoader } from "@/components/ui/loading";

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
      <PageLoader />
    );
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-2xl font-semibold">Add photos</h1>
      <p className="mt-1 text-sm text-muted">
        Step 4 of 5 — only 1 photo is required (up to 5). Then you&apos;ll
        review and publish.
      </p>

      <div className="mt-6">
        <PhotoPicker photos={photos} onChange={setPhotos} disabled={busy} />
      </div>

      {error ? <p className="mt-3 text-sm text-muted">{error}</p> : null}

      <div className="mt-6">
        <Button
          className="w-full"
          disabled={busy || !photos.length}
          onClick={uploadAndContinue}
        >
          {busy ? <Spinner className="h-4 w-4" /> : null}
          {busy ? "Uploading…" : "Continue to review"}
        </Button>
      </div>
    </div>
  );
}
