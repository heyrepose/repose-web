"use client";

import { FormSkeleton } from "@/components/ui/page-skeletons";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ListingCondition } from "@repose/api-types";
import { CONDITION_BADGE } from "@repose/ui";
import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { PhotoPicker } from "@/components/sell/photo-picker";
import { apiFetch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import {
  saveListingPhotos,
  toListingPhotos,
  type ListingPhoto,
} from "@/lib/listing-photos";

const CONDITIONS = Object.keys(CONDITION_BADGE) as ListingCondition[];

const schema = z.object({
  title: z.string().min(3).max(80),
  brand: z.string().max(40).optional().or(z.literal("")),
  size: z.string().max(20).optional().or(z.literal("")),
  description: z.string().max(1000).optional().or(z.literal("")),
  condition: z.enum([
    "NEW_WITH_TAGS",
    "NEW_WITHOUT_TAGS",
    "VERY_GOOD",
    "GOOD",
    "SATISFACTORY",
  ]),
  priceAed: z.string().regex(/^\d+(\.\d{1,2})?$/, "Enter a valid AED amount"),
});

type FormValues = z.infer<typeof schema>;

type ListingDetail = {
  id: string;
  title?: string | null;
  brand?: string | null;
  size?: string | null;
  description?: string | null;
  condition?: ListingCondition | null;
  priceAed?: string | null;
  status: string;
  images: Array<{ url: string; sortOrder: number }>;
};

export default function EditListingPage() {
  const { listingId } = useParams<{ listingId: string }>();
  const router = useRouter();
  const { toast } = useToast();
  const [photos, setPhotos] = useState<ListingPhoto[]>([]);
  const [busy, setBusy] = useState(false);
  const [hydratedPhotos, setHydratedPhotos] = useState(false);

  const { data: listing, isLoading } = useQuery({
    queryKey: ["listing", listingId],
    queryFn: () => apiFetch<ListingDetail>(`/listings/${listingId}`),
  });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const condition = watch("condition");

  useEffect(() => {
    if (!listing) return;
    reset({
      title: listing.title ?? "",
      brand: listing.brand ?? "",
      size: listing.size ?? "",
      description: listing.description ?? "",
      condition: listing.condition ?? "VERY_GOOD",
      priceAed: listing.priceAed ?? "",
    });
    if (!hydratedPhotos) {
      setPhotos(toListingPhotos(listing.images ?? []));
      setHydratedPhotos(true);
    }
  }, [listing, reset, hydratedPhotos]);

  async function onSubmit(values: FormValues) {
    if (!photos.length) {
      toast("Add at least one photo", "error");
      return;
    }
    setBusy(true);
    try {
      await apiFetch(`/listings/${listingId}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: values.title,
          brand: values.brand || undefined,
          size: values.size || undefined,
          description: values.description || undefined,
          condition: values.condition,
          priceAed: values.priceAed,
        }),
      });

      await saveListingPhotos(listingId, photos, (id, patch) =>
        setPhotos((list) =>
          list.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        ),
      );

      toast("Listing updated", "success");
      router.push(`/listing/${listingId}`);
    } catch (e) {
      toast("Could not save listing", "error", e);
      setBusy(false);
    }
  }

  if (isLoading || !listing) {
    return <FormSkeleton fields={5} />;
  }

  if (listing.status !== "ACTIVE" && listing.status !== "DRAFT") {
    return (
      <p className="text-sm text-muted">
        This listing can&apos;t be edited in its current state.
      </p>
    );
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-2xl font-semibold">Edit listing</h1>
      <p className="mt-1 text-sm text-muted">
        Update photos, details, condition, and price.
      </p>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-6 flex flex-col gap-5"
      >
        <div>
          <p className="mb-3 text-sm font-medium text-text">Photos</p>
          <PhotoPicker photos={photos} onChange={setPhotos} disabled={busy} />
        </div>

        <Input
          label="Title"
          error={errors.title?.message}
          {...register("title")}
        />
        <Input label="Brand (optional)" {...register("brand")} />
        <Input label="Size (optional)" {...register("size")} />
        <Textarea label="Description (optional)" {...register("description")} />

        <fieldset>
          <legend className="mb-3 text-sm font-semibold">Condition</legend>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {CONDITIONS.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={condition === c}
                onClick={() => setValue("condition", c)}
                className={cn(
                  "min-h-[44px] shrink-0 rounded-pill px-4 py-2.5 text-sm font-medium",
                  condition === c
                    ? "bg-primary text-surface"
                    : "border border-card-border bg-surface text-muted",
                )}
              >
                {CONDITION_BADGE[c].label}
              </button>
            ))}
          </div>
        </fieldset>

        <Input
          label="Price (AED)"
          error={errors.priceAed?.message}
          {...register("priceAed")}
        />

        <Button type="submit" disabled={busy} className="w-full">
          {busy ? <Spinner className="h-4 w-4" /> : null}
          Save changes
        </Button>
        {listing.status === "DRAFT" ? (
          <Link href={`/sell/${listingId}/condition-price`} className="w-full">
            <Button type="button" variant="outline" className="w-full">
              Continue to publish
            </Button>
          </Link>
        ) : null}
      </form>
    </div>
  );
}
