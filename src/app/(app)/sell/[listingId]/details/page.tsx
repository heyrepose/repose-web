"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { SellShell, SellTip } from "@/components/sell/sell-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageLoader } from "@/components/ui/loading";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { apiFetch } from "@/lib/api-client";
import { sizeSuggestions, useDraftListing, useFromPreview } from "@/lib/sell";
import { useSearchFacets } from "@/lib/use-search-facets";
import { cn } from "@/lib/utils";

const LIMITS = { title: 80, brand: 40, size: 20, description: 1000 };

const schema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Give your item a title of at least 3 characters.")
    .max(LIMITS.title),
  brand: z.string().max(LIMITS.brand).optional().or(z.literal("")),
  size: z.string().max(LIMITS.size).optional().or(z.literal("")),
  description: z
    .string()
    .max(LIMITS.description)
    .optional()
    .or(z.literal("")),
});

type FormValues = z.infer<typeof schema>;

function Count({ value, limit }: { value?: string; limit: number }) {
  return (
    <p className="mt-1 text-right text-xs tabular-nums text-muted">
      {value?.length ?? 0}/{limit}
    </p>
  );
}

export default function SellDetailsPage() {
  const { listingId } = useParams<{ listingId: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const fromPreview = useFromPreview();
  const target = useRef<string>(undefined);

  const { data: listing, isLoading } = useDraftListing(listingId);
  const category = listing?.category?.slug;
  const { data: facets } = useSearchFacets({
    category,
    enabled: Boolean(category),
  });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (listing) {
      reset(
        {
          title: listing.title ?? "",
          brand: listing.brand ?? "",
          size: listing.size ?? "",
          description: listing.description ?? "",
        },
        // A background refetch must not wipe what is being typed.
        { keepDirtyValues: true },
      );
    }
  }, [listing, reset]);

  const values = watch();
  const sizes = sizeSuggestions(category);

  async function save(form: FormValues) {
    try {
      await apiFetch(`/listings/${listingId}`, {
        method: "PATCH",
        // Empty strings are sent so a cleared field is cleared.
        body: JSON.stringify({
          title: form.title,
          brand: form.brand ?? "",
          size: form.size ?? "",
          description: form.description ?? "",
        }),
      });
      await queryClient.invalidateQueries({
        queryKey: ["listing", listingId],
      });
      const next = fromPreview ? "checkout" : "condition-price";
      router.push(target.current ?? `/sell/${listingId}/${next}`);
    } catch (e) {
      toast("Could not save details.", "error", e);
    }
  }

  if (isLoading) return <PageLoader />;

  return (
    <SellShell
      step={2}
      listingId={listingId}
      title="Describe your item"
      description="Only the title is required. Saved as a draft when you continue."
      aside={
        <SellTip title="Listings that sell">
          <ul>
            <li>Name the item, its colour and material in the title.</li>
            <li>Say how often it was worn and mention any marks.</li>
            <li>Add measurements if the size runs large or small.</li>
          </ul>
        </SellTip>
      }
      actions={
        <>
          <Link href="/sell">
            <Button type="button" variant="outline">
              Back
            </Button>
          </Link>
          <Button
            type="submit"
            form="details-form"
            className="flex-1"
            disabled={isSubmitting}
            onClick={() => (target.current = undefined)}
          >
            {isSubmitting ? <Spinner className="h-4 w-4" /> : null}
            {fromPreview ? "Save and preview" : "Continue"}
          </Button>
        </>
      }
    >
      <form
        id="details-form"
        onSubmit={handleSubmit(save)}
        className="flex flex-col gap-4 rounded-card border border-card-border bg-surface p-4"
      >
        <div>
          <Input
            label="Title"
            placeholder="e.g. Cream silk blouse with draped neck"
            maxLength={LIMITS.title}
            error={errors.title?.message}
            {...register("title")}
          />
          <Count value={values.title} limit={LIMITS.title} />
        </div>

        <div>
          <Input
            label="Brand (optional)"
            placeholder="e.g. Burberry"
            maxLength={LIMITS.brand}
            list="brand-options"
            autoComplete="off"
            error={errors.brand?.message}
            {...register("brand")}
          />
          <datalist id="brand-options">
            {(facets?.brand ?? []).map((b) => (
              <option key={b.value} value={b.value} />
            ))}
          </datalist>
        </div>

        <div className="flex flex-col gap-2">
          <Input
            label="Size (optional)"
            placeholder="Pick below or type your own"
            maxLength={LIMITS.size}
            autoComplete="off"
            error={errors.size?.message}
            {...register("size")}
          />
          {sizes.length ? (
            <div className="flex flex-wrap gap-2" aria-label="Common sizes">
              {sizes.map((size) => {
                const chosen = values.size === size;
                return (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={chosen}
                    onClick={() =>
                      setValue("size", chosen ? "" : size, {
                        shouldDirty: true,
                      })
                    }
                    className={cn(
                      "min-h-[44px] min-w-[44px] rounded-pill border px-3 text-sm font-medium",
                      chosen
                        ? "border-primary bg-primary text-surface"
                        : "border-card-border bg-surface hover:border-primary",
                    )}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        <div>
          <Textarea
            label="Description (optional)"
            placeholder="Fit, fabric, how often it was worn, any marks…"
            maxLength={LIMITS.description}
            error={errors.description?.message}
            {...register("description")}
          />
          <Count value={values.description} limit={LIMITS.description} />
        </div>
      </form>
    </SellShell>
  );
}
