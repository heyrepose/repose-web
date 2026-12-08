import Image from "@/components/ui/image";
import Link from "next/link";
import { CreditCard, MessageCircle, ShieldCheck, Tag } from "lucide-react";

type TrustPillar = {
  icon: typeof ShieldCheck;
  title: string;
  description: string;
};

/** Only promise what the product does today (see /help and /terms). */
const TRUST_PILLARS: readonly TrustPillar[] = [
  {
    icon: CreditCard,
    title: "Payment held safely",
    description:
      "Pay by card through Stripe. The money is held until you confirm receipt, or released automatically 7 days after shipping.",
  },
  {
    icon: ShieldCheck,
    title: "Disputes reviewed",
    description:
      "Something wrong? Open a dispute before you confirm receipt and our team reviews it.",
  },
  {
    icon: Tag,
    title: "Clear condition grades",
    description:
      "Every listing carries one of five grades, from New with tags to Satisfactory.",
  },
  {
    icon: MessageCircle,
    title: "Know your seller",
    description:
      "Message sellers before you buy, read their reviews and report anything suspicious.",
  },
];

export function CuratedTrustSection({
  menListingCount,
}: {
  menListingCount?: number | null;
}) {
  const menCountLabel =
    menListingCount != null && menListingCount > 0
      ? `${menListingCount.toLocaleString("en-US")} ${menListingCount === 1 ? "listing" : "listings"}`
      : "Shop now";

  return (
    <section aria-label="Curated collections and marketplace trust">
      {/* ── Top Row: Two Editorial Promo Cards ──────────────────────── */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
        {/* Left Card: Men's Collection */}
        <Link
          href="/category/men"
          className="group relative block aspect-[3/2] w-full overflow-hidden rounded-card bg-accent-soft"
        >
          <Image
            src="/images/Link.png"
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
          />

          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#f3ebde]/90 via-[#f3ebde]/40 to-transparent md:from-[#f3ebde]/60 md:via-transparent"
            aria-hidden
          />

          <div className="absolute inset-x-0 bottom-0 flex flex-col items-start p-5 sm:p-7 md:p-8">
            <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-primary sm:text-[11px]">
              Wardrobe staples
            </p>
            <h3 className="mt-1 text-2xl font-semibold leading-tight tracking-tight text-primary sm:text-[28px] lg:text-[32px]">
              Men&apos;s Collection
            </h3>
            <span className="mt-3 inline-flex items-center rounded-full bg-primary px-3.5 py-1 text-xs font-medium text-white shadow-sm">
              {menCountLabel}
            </span>
          </div>
        </Link>

        {/* Right Card: Designer Picks */}
        <Link
          href="/search?maxPrice=1000&sort=newest"
          className="group relative flex aspect-[3/2] w-full flex-col overflow-hidden rounded-card bg-primary"
        >
          {/* Top image slot — cropped above the baked-in bottom caption */}
          <div className="relative w-full flex-[68] overflow-hidden bg-accent-soft">
            <Image
              src="/images/ImageSlot.png"
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover object-[50%_34%] transition-transform duration-500 group-hover:scale-[1.02]"
            />
          </div>

          {/* Bottom dark green panel */}
          <div className="relative z-10 flex flex-[32] items-center justify-between gap-4 bg-primary px-5 py-4 sm:px-7 md:px-8">
            <div className="min-w-0">
              <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-accent-soft sm:text-[11px]">
                Easy on the wallet
              </p>
              <h3 className="mt-1 text-2xl font-semibold leading-tight tracking-tight text-white sm:text-[28px] lg:text-[32px]">
                Under 1,000 AED
              </h3>
            </div>

            <span className="shrink-0 whitespace-nowrap rounded-full bg-accent-soft px-4 py-2 text-xs font-medium text-primary transition-colors group-hover:bg-surface sm:px-5 sm:py-2.5 sm:text-sm">
              Shop now
            </span>
          </div>
        </Link>
      </div>

      {/* ── Bottom Block: Trust Starts With Transparency ───────────── */}
      <div className="mt-14 md:mt-20">
        <div className="mx-auto max-w-[660px] text-center">
          <h2 className="text-2xl font-semibold tracking-tight text-primary sm:text-[28px] md:text-[32px]">
            Trust starts with transparency
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-[15px]">
            Buy directly from people across the UAE, with your payment held
            safely until the item reaches you.
          </p>
        </div>

        {/* Full-bleed dashed wave across desktop */}
        <div
          className="relative left-1/2 mt-8 hidden w-screen -ml-[50vw] overflow-hidden md:mt-10 md:block"
          aria-hidden
        >
          <svg
            viewBox="0 0 1440 64"
            fill="none"
            preserveAspectRatio="none"
            className="h-10 w-full lg:h-12"
          >
            <path
              d="M-10 8 C 220 8, 320 48, 520 48 C 720 48, 820 14, 1020 14 C 1220 14, 1320 46, 1450 42"
              stroke="#264a2e"
              strokeWidth="1.5"
              strokeDasharray="6 6"
              strokeOpacity="0.8"
            />
          </svg>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 md:mt-4 lg:grid-cols-4 lg:gap-8">
          {TRUST_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="flex flex-col items-start">
                <Icon
                  className="h-5 w-5 text-primary"
                  strokeWidth={1.65}
                  aria-hidden
                />
                <h3 className="mt-3.5 text-[15px] font-semibold text-primary sm:text-base">
                  {pillar.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted sm:text-[13px]">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/help#buying"
            className="inline-flex min-h-[44px] items-center text-sm font-medium text-primary underline underline-offset-4 hover:opacity-80"
          >
            How buying works
          </Link>
        </div>
      </div>
    </section>
  );
}

