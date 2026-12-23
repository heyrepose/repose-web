"use client";

import { FormSkeleton } from "@/components/ui/page-skeletons";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import type { ListingCondition } from "@repose/api-types";
import { CONDITION_BADGE } from "@repose/ui";
import { CONDITION_DESCRIPTION } from "@/components/product/condition-badge";
import { EarningsSummary, SellShell } from "@/components/sell/sell-shell";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";
import { apiFetch } from "@/lib/api-client";
import { earnings, useDraftListing, useFromPreview } from "@/lib/sell";
import { cn } from "@/lib/utils";

const CONDITIONS = Object.keys(CONDITION_BADGE) as ListingCondition[];

const schema = z.object({
  condition: z.enum(
    [
      "NEW_WITH_TAGS",
      "NEW_WITHOUT_TAGS",
      "VERY_GOOD",
      "GOOD",
      "SATISFACTORY",
    ],
    { errorMap: () => ({ message: "Choose the condition." }) },
  ),
  priceAed: z
    .string()
    .trim()
    .regex(/^\d+(\.\d{1,2})?$/, "Enter a price in AED, e.g. 150 or 149.50")
    .refine((v) => Number(v) > 0, "The price must be more than zero."),
});

type FormValues = z.infer<typeof schema>;

export default function SellConditionPricePage() {
  const { listingId } = useParams<{ listingId: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const fromPreview = useFromPreview();
  const { data: listing, isLoading } = useDraftListing(listingId);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (listing) {
      reset(
        {
          // Left unchosen on a new draft: the seller should decide.
          condition: listing.condition ?? undefined,
          priceAed: listing.priceAed ?? "",
        },
        { keepDirtyValues: true },
      );
    }
  }, [listing, reset]);

  const condition = watch("condition");
  const price = watch("priceAed");

  async function save(values: FormValues) {
    try {
      // Saved only; publishing happens on the preview.
      await apiFetch(`/listings/${listingId}`, {
        method: "PATCH",
        body: JSON.stringify(values),
      });
      await queryClient.invalidateQueries({
        queryKey: ["listing", listingId],
      });
      const next = fromPreview ? "checkout" : "photos";
      router.push(`/sell/${listingId}/${next}`);
    } catch (e) {
      toast("Could not save condition and price.", "error", e);
    }
  }

  if (isLoading) return <FormSkeleton fields={4} />;

  return (
    <SellShell
      step={3}
      listingId={listingId}
      title="Condition and price"
      description="An honest condition means fewer problems after the sale."
      aside={
        <EarningsSummary
          amounts={
            /^\d+(\.\d{1,2})?$/.test(price ?? "") ? earnings(price) : null
          }
        />
      }
      actions={
        <>
          <Link href={`/sell/${listingId}/details`}>
            <Button type="button" variant="outline">
              Back
            </Button>
          </Link>
          <Button
            type="submit"
            form="price-form"
            className="flex-1"
            disabled={isSubmitting}
          >
            {isSubmitting ? <Spinner className="h-4 w-4" /> : null}
            {fromPreview ? "Save and preview" : "Continue to photos"}
          </Button>
        </>
      }
    >
      <form id="price-form" onSubmit={handleSubmit(save)} noValidate>
        <fieldset>
          <legend className="mb-2 text-sm font-bold">Condition</legend>
          <div className="flex flex-col gap-2">
            {CONDITIONS.map((c) => (
              <label
                key={c}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-[18px] border-2 p-4 transition-colors",
                  condition === c
                    ? "border-primary bg-tint"
                    : "border-transparent bg-bg hover:border-primary/40",
                )}
              >
                <input
                  type="radio"
                  value={c}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-primary)]"
                  {...register("condition")}
                />
                <span>
                  <span className="block text-sm font-bold">
                    {CONDITION_BADGE[c].label}
                  </span>
                  <span className="block text-xs text-muted">
                    {CONDITION_DESCRIPTION[c]}
                  </span>
                </span>
              </label>
            ))}
          </div>
          {errors.condition ? (
            <p className="mt-2 text-sm font-semibold" role="alert">
              {errors.condition.message}
            </p>
          ) : null}
        </fieldset>

        <label className="mt-5 flex flex-col gap-2">
          <span className="text-sm font-bold">Price</span>
          <span className="relative block">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-muted">
              AED
            </span>
            <input
              inputMode="decimal"
              placeholder="0.00"
              autoComplete="off"
              aria-invalid={errors.priceAed ? true : undefined}
              className={cn(
                "min-h-[64px] w-full rounded-[18px] border-2 border-transparent bg-bg pl-16 pr-4 text-2xl font-bold outline-none focus:border-primary",
                errors.priceAed && "border-text",
              )}
              {...register("priceAed")}
            />
          </span>
          {errors.priceAed ? (
            <span className="text-sm font-semibold" role="alert">
              {errors.priceAed.message}
            </span>
          ) : null}
        </label>
      </form>
    </SellShell>
  );
}
