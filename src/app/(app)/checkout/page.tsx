"use client";

import Image from "@/components/ui/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { apiFetch, getErrorToastMessage } from "@/lib/api-client";
import { useRequireAuth } from "@/lib/hooks";
import { formatAed, cn } from "@/lib/utils";
import { SandboxTestCards } from "@/components/checkout/sandbox-test-cards";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { PageHeader } from "@/components/ui/page-header";
import { CheckoutSteps } from "@/components/checkout/checkout-steps";
import { Check, Lock, MapPin, Plus, ShieldCheck } from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import { useToast } from "@/components/ui/toast";
import { PageLoader } from "@/components/ui/loading";

type OrderCreate = {
  orderId: string;
  status: string;
  subtotalAed?: string;
  commissionAed?: string;
  totalAed: string;
  /** Stripe-hosted Checkout page to send the buyer to. */
  checkoutUrl: string;
};

type Address = {
  id: string;
  label?: string | null;
  line1: string;
  line2?: string | null;
  city: string;
  emirate: string;
  isDefault?: boolean;
};

type ListingPreview = {
  id: string;
  title: string;
  priceAed: string;
  status?: string;
  images?: Array<{ url: string }>;
  mainImageUrl?: string | null;
};

function CheckoutInner() {
  const requireAuth = useRequireAuth();
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const listingIdParam = searchParams.get("listingId");
  // Stripe sends the buyer back here (cancel_url) if they leave the payment page.
  const canceled = searchParams.get("canceled") === "1";

  const [step, setStep] = useState<"address" | "pay">("address");
  const [listing, setListing] = useState<ListingPreview | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [addressId, setAddressId] = useState<string | null>(null);
  const [order, setOrder] = useState<OrderCreate | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: "Home",
    line1: "",
    line2: "",
    city: "Dubai",
    emirate: "Dubai",
    isDefault: true,
  });

  useEffect(() => {
    if (!requireAuth()) {
      setLoading(false);
      return;
    }

    async function load() {
      try {
        // Older builds kept an in-page card form's state here; payment now lives on Stripe.
        sessionStorage.removeItem("repose_checkout");

        const addressList = await apiFetch<Address[]>("/addresses").catch(
          () => [] as Address[],
        );
        setAddresses(addressList);
        const def =
          addressList.find((a) => a.isDefault)?.id ??
          addressList[0]?.id ??
          null;
        setAddressId(def);

        const id =
          listingIdParam ??
          (() => {
            try {
              const raw = sessionStorage.getItem("repose_checkout_listing");
              return raw
                ? (JSON.parse(raw) as { listingId: string }).listingId
                : null;
            } catch {
              return null;
            }
          })();

        if (!id) {
          setError(
            "No item selected. Open your bag and checkout one product at a time.",
          );
          setLoading(false);
          return;
        }

        const listingData = await apiFetch<ListingPreview>(`/listings/${id}`);
        if (listingData.status && listingData.status !== "ACTIVE") {
          setError("This listing is no longer available.");
          setLoading(false);
          return;
        }
        setListing(listingData);
        sessionStorage.setItem(
          "repose_checkout_listing",
          JSON.stringify({
            listingId: listingData.id,
            priceAed: listingData.priceAed,
          }),
        );
      } catch (e) {
        setError(getErrorToastMessage(e, "Checkout failed."));
      } finally {
        setLoading(false);
      }
    }

    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listingIdParam]);

  async function createOrder() {
    if (!addressId || !listing) return;
    setCreating(true);
    setError(null);
    try {
      // P2P: exactly one listing per order
      const created = await apiFetch<OrderCreate>("/orders", {
        method: "POST",
        body: JSON.stringify({
          listingIds: [listing.id],
          addressId,
        }),
      });
      setOrder(created);
      setStep("pay");
      // Payment happens on Stripe's hosted page; the webhook (not this redirect) confirms it.
      window.location.assign(created.checkoutUrl);
    } catch (e) {
      const message = getErrorToastMessage(e, "Could not start payment.");
      setError(message);
      toast("Could not start payment.", "error", e);
      setCreating(false);
    }
  }

  async function saveAddress() {
    if (!addrForm.line1.trim()) return;
    try {
      const created = await apiFetch<Address>("/addresses", {
        method: "POST",
        body: JSON.stringify(addrForm),
      });
      const list = await apiFetch<Address[]>("/addresses");
      setAddresses(list);
      setAddressId(created.id);
      setAddOpen(false);
      setAddrForm((f) => ({ ...f, line1: "", line2: "" }));
      toast("Address saved", "success");
    } catch (e) {
      const message = getErrorToastMessage(e, "Could not save address.");
      setError(message);
      toast("Could not save address.", "error", e);
    }
  }

  if (loading) {
    return (
      <PageLoader />
    );
  }

  if (error && !listing && !order) {
    return (
      <div className="mx-auto max-w-lg">
        <h1 className="text-2xl font-semibold">Checkout</h1>
        <p className="mt-4 text-sm text-muted">{error}</p>
        <Link href="/cart" className="mt-4 inline-block text-sm text-primary">
          Back to bag
        </Link>
      </div>
    );
  }

  const imageUrl = listing?.images?.[0]?.url ?? listing?.mainImageUrl ?? null;
  const displayTotal = listing?.priceAed ?? order?.totalAed ?? "0";

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8">
      <div className="rounded-[20px] border border-card-border bg-surface px-4 py-5">
        <CheckoutSteps current={step === "address" ? 0 : 1} />
      </div>
      <PageHeader
        title="Checkout"
        subtitle="One listing per order — you pay and receive it from that seller."
        crumbs={[{ label: "Bag", href: "/cart" }, { label: "Checkout" }]}
      />

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="flex min-w-0 flex-col gap-4">
          {step === "address" ? (
            <>
              {canceled ? (
                <p className="rounded-[16px] border border-[#f1d9a8] bg-[#fdf6e6] px-4 py-3 text-sm text-[#7a5410]">
                  Payment was cancelled — you haven&apos;t been charged. Choose
                  an address to try again.
                </p>
              ) : null}
              <section className="rounded-[24px] border border-card-border bg-surface p-6">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <h2 className="flex items-center gap-3 text-lg font-semibold tracking-tight">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft">
                      <MapPin className="h-[18px] w-[18px] text-primary" />
                    </span>
                    Delivery address
                  </h2>
                  <button
                    type="button"
                    className="flex min-h-[44px] items-center gap-1 rounded-pill px-3 text-sm font-semibold text-primary hover:bg-tint"
                    onClick={() => setAddOpen(true)}
                  >
                    <Plus className="h-4 w-4" />
                    Add new
                  </button>
                </div>
                {!addresses.length ? (
                  <button
                    type="button"
                    onClick={() => setAddOpen(true)}
                    className="w-full rounded-[18px] border-[1.5px] border-dashed border-[#264a2e66] p-8 text-sm text-muted hover:bg-tint"
                  >
                    Add a delivery address to continue.
                  </button>
                ) : (
                  <ul className="grid gap-3 sm:grid-cols-2">
                    {addresses.map((a) => {
                      const selected = addressId === a.id;
                      return (
                        <li key={a.id}>
                          <button
                            type="button"
                            aria-pressed={selected}
                            onClick={() => setAddressId(a.id)}
                            className={cn(
                              "relative h-full w-full rounded-[18px] border-[1.5px] p-5 pr-12 text-left text-sm transition-colors",
                              selected
                                ? "border-primary bg-tint"
                                : "border-card-border bg-surface hover:border-primary",
                            )}
                          >
                            <span
                              aria-hidden
                              className={cn(
                                "absolute right-4 top-4 flex h-5 w-5 items-center justify-center rounded-full border",
                                selected
                                  ? "border-primary bg-primary text-surface"
                                  : "border-card-border",
                              )}
                            >
                              {selected ? <Check className="h-3 w-3" /> : null}
                            </span>
                            <p className="font-bold">{a.label ?? "Address"}</p>
                            <p className="mt-1 text-muted">
                              {a.line1}
                              {a.line2 ? `, ${a.line2}` : ""}
                            </p>
                            <p className="text-muted">
                              {a.city}, {a.emirate}
                            </p>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>

              <SandboxTestCards />
            </>
          ) : order ? (
            <div className="flex flex-col items-center gap-4 rounded-[24px] border border-card-border bg-surface px-5 py-14 text-center">
              <Spinner />
              <p className="text-sm text-muted">
                Taking you to our secure payment page…
              </p>
              <a
                href={order.checkoutUrl}
                className="text-sm font-bold text-primary underline-offset-2 hover:underline"
              >
                Not redirected? Continue to payment
              </a>
              <p className="max-w-sm text-xs text-muted">
                Funds are held securely until you confirm receipt (or after 7
                days of shipping).
              </p>
            </div>
          ) : null}
        </div>

        <aside className="flex flex-col gap-5 rounded-[24px] border border-card-border bg-surface p-6 lg:sticky lg:top-[calc(var(--app-header-height,8rem)+1.5rem)]">
          <h2 className="text-lg font-semibold tracking-tight">Order summary</h2>
          {listing ? (
            <div className="flex gap-3">
              <div className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-[14px] bg-[#ebe6dc]">
                {imageUrl ? (

                  <Image
                    src={imageUrl}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-[15px] font-semibold leading-snug">
                  {listing.title}
                </p>
                <p className="mt-1 text-xs text-muted">Quantity 1</p>
              </div>
            </div>
          ) : null}

          <div className="border-t border-card-border pt-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted">Item price</span>
              <span className="tabular-nums">{formatAed(displayTotal)}</span>
            </div>
            <div className="mt-3 flex items-baseline justify-between border-t border-card-border pt-3">
              <span className="text-base font-bold">Total</span>
              <span className="text-2xl font-bold tracking-tight text-primary tabular-nums">
                {formatAed(displayTotal)}
              </span>
            </div>
          </div>

          {error ? <p className="text-sm font-semibold">{error}</p> : null}

          {step === "address" ? (
            <Button
              className="w-full"
              disabled={!addressId || creating || !listing}
              onClick={createOrder}
            >
              {creating ? (
                <Spinner className="h-4 w-4" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              Continue to payment
            </Button>
          ) : null}

          {process.env.NODE_ENV === "development" ||
          process.env.DEMO_MODE === "true" ? (
            <div className="rounded-[16px] bg-tint p-4 text-xs leading-relaxed text-primary">
              <p className="font-semibold">Test mode — no real money</p>
              <p>On the payment page use card 4242 4242 4242 4242,</p>
              <p>any future expiry, any CVC and any postcode.</p>
            </div>
          ) : null}

          <div className="flex gap-3 rounded-[16px] bg-tint p-4">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <p className="text-xs leading-relaxed text-text">
              You pay the listed price — platform commission comes from the
              seller. Payment is held until you confirm delivery.
            </p>
          </div>
        </aside>
      </div>

      <Sheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add address"
        footer={
          <Button className="w-full" onClick={saveAddress}>
            Save address
          </Button>
        }
      >
        <div className="flex flex-col gap-3">
          <Input
            label="Label"
            value={addrForm.label}
            onChange={(e) =>
              setAddrForm({ ...addrForm, label: e.target.value })
            }
          />
          <Input
            label="Line 1"
            value={addrForm.line1}
            onChange={(e) =>
              setAddrForm({ ...addrForm, line1: e.target.value })
            }
          />
          <Input
            label="Line 2"
            value={addrForm.line2}
            onChange={(e) =>
              setAddrForm({ ...addrForm, line2: e.target.value })
            }
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="City"
              value={addrForm.city}
              onChange={(e) =>
                setAddrForm({ ...addrForm, city: e.target.value })
              }
            />
            <Input
              label="Emirate"
              value={addrForm.emirate}
              onChange={(e) =>
                setAddrForm({ ...addrForm, emirate: e.target.value })
              }
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={addrForm.isDefault}
              onChange={(e) =>
                setAddrForm({ ...addrForm, isDefault: e.target.checked })
              }
            />
            Set as default
          </label>
        </div>
      </Sheet>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <PageLoader />
      }
    >
      <CheckoutInner />
    </Suspense>
  );
}
