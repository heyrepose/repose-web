import Image from "next/image";
import Link from "next/link";
import { Clock, CreditCard, ShieldCheck, Truck } from "lucide-react";

type TrustPillar = {
  icon: typeof ShieldCheck;
  title: string;
  description: string;
};

const TRUST_PILLARS: readonly TrustPillar[] = [
  {
    icon: ShieldCheck,
    title: "Authenticated in-house",
    description:
      "Specialists inspect materials, hardware and stitching. Anything that fails never reaches the vault.",
  },
  {
    icon: CreditCard,
    title: "Buyer protection",
    description:
      "Payment is held until you confirm the item matches its listing. Seven-day free returns.",
  },
  {
    icon: Clock,
    title: "Condition graded honestly",
    description:
      "New with tags to Good — flaws photographed and described, never hidden.",
  },
  {
    icon: Truck,
    title: "Next-day in Dubai",
    description:
      "Free shipping over 200 AED, same-day courier across Business Bay and Downtown.",
  },
];

export function CuratedTrustSection({
  menListingCount,
}: {
  menListingCount?: number | null;
}) {
  const menCountLabel =
    menListingCount != null && menListingCount > 0
      ? `${menListingCount.toLocaleString("en-US")} listings`
      : "842 listings";

  return (
    <section aria-label="Curated collections and marketplace trust">
      {/* ── Top Row: Two Editorial Promo Cards ──────────────────────── */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
        {/* Left Card: Men's Collection */}
        <Link
          href="/category/men"
          className="group relative block aspect-[3/2] w-full overflow-hidden rounded-[14px] bg-[#dfd7c9] md:rounded-[18px]"
        >
          <Image
            src="/images/Link.png"
            alt="Men's Collection"
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
          />

          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#ebe5dc]/70 via-[#ebe5dc]/20 to-transparent md:from-[#ebe5dc]/45 md:via-transparent"
            aria-hidden
          />

          <div className="absolute inset-x-0 bottom-0 flex flex-col items-start p-5 sm:p-7 md:p-8">
            <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#354c39] sm:text-[11px]">
              Wardrobe staples
            </p>
            <h3 className="mt-1 text-2xl font-semibold leading-tight tracking-tight text-[#1e3f24] sm:text-[28px] lg:text-[32px]">
              Men&apos;s Collection
            </h3>
            <span className="mt-3 inline-flex items-center rounded-full bg-[#224729] px-3.5 py-1 text-xs font-medium text-white shadow-sm transition-colors group-hover:bg-[#19361f]">
              {menCountLabel}
            </span>
          </div>
        </Link>

        {/* Right Card: Designer Picks */}
        <Link
          href="/search?maxPrice=1000&sort=newest"
          className="group relative flex aspect-[3/2] w-full flex-col overflow-hidden rounded-[14px] bg-[#1f4425] md:rounded-[18px]"
        >
          {/* Top image slot — cropped above the baked-in bottom caption */}
          <div className="relative w-full flex-[54] overflow-hidden bg-[#ddd4c6]">
            <Image
              src="/images/ImageSlot.png"
              alt="Designer Picks"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover object-[50%_34%] transition-transform duration-500 group-hover:scale-[1.02]"
            />
          </div>

          {/* Bottom dark green panel */}
          <div className="relative z-10 flex flex-[46] items-center justify-between gap-4 bg-[#1f4425] px-5 py-4 sm:px-7 md:px-8">
            <div className="min-w-0">
              <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#a9c2ad] sm:text-[11px]">
                Curated for you
              </p>
              <h3 className="mt-1 text-2xl font-semibold leading-tight tracking-tight text-white sm:text-[28px] lg:text-[32px]">
                Designer Picks
              </h3>
            </div>

            <span className="shrink-0 whitespace-nowrap rounded-full bg-[#a7e055] px-4 py-2 text-xs font-medium text-[#1b3a20] transition-colors group-hover:bg-[#b5e966] sm:px-5 sm:py-2.5 sm:text-sm">
              Under 1,000 AED
            </span>
          </div>
        </Link>
      </div>

      {/* ── Bottom Block: Trust Starts With Transparency ───────────── */}
      <div className="mt-14 md:mt-20">
        <div className="mx-auto max-w-[660px] text-center">
          <h2 className="text-2xl font-semibold tracking-tight text-[#1f4425] sm:text-[28px] md:text-[32px]">
            Trust starts with transparency
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#706a5f] sm:text-[15px]">
            Every listing is checked by a specialist before it goes live —
            condition graded honestly, labels and serials photographed, price
            benchmarked against the resale market.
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
                  className="h-5 w-5 text-[#1f4425]"
                  strokeWidth={1.65}
                  aria-hidden
                />
                <h3 className="mt-3.5 text-[15px] font-semibold text-[#1f4425] sm:text-base">
                  {pillar.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#706a5f] sm:text-[13px]">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

