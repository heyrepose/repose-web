"use client";

import Image from "@/components/ui/image";
import Link from "next/link";
import { useAuthModal } from "@/lib/auth-modal";
import { useAuthStore } from "@/lib/auth-store";

type BrandLogo = {
  name: string;
  src: string;
  width: number;
  height: number;
  sizeClass: string;
};

const BRAND_LOGOS: readonly BrandLogo[] = [
  {
    name: "Rolex",
    src: "/brand_logos/rolex.png",
    width: 104,
    height: 104,
    sizeClass: "h-10 sm:h-12",
  },
  {
    name: "Nike",
    src: "/brand_logos/nike.png",
    width: 83,
    height: 46,
    sizeClass: "h-7 sm:h-9",
  },
  {
    name: "Gucci",
    src: "/brand_logos/Gucci.png",
    width: 384,
    height: 103,
    sizeClass: "h-7 sm:h-9",
  },
  {
    name: "Zara",
    src: "/brand_logos/zara.png",
    width: 193,
    height: 82,
    sizeClass: "h-8 sm:h-10",
  },
  {
    name: "Adidas",
    src: "/brand_logos/adidas.png",
    width: 146,
    height: 146,
    sizeClass: "h-10 sm:h-12",
  },
  {
    name: "H&M",
    src: "/brand_logos/h&m.png",
    width: 119,
    height: 119,
    sizeClass: "h-9 sm:h-11",
  },
  {
    name: "Cartier",
    src: "/brand_logos/cartier.png",
    width: 280,
    height: 82,
    sizeClass: "h-8 sm:h-10",
  },
];

// Repeat twice per track half so even wide 4K viewports never see a seam.
const MARQUEE_HALF = [...BRAND_LOGOS, ...BRAND_LOGOS];

/** The logos repeat to fill the marquee; only the first set is reachable. */
const isRepeat = (halfIndex: number, idx: number) =>
  halfIndex > 0 || idx >= BRAND_LOGOS.length;

export function MemberAndBrandsSection() {
  const openAuth = useAuthModal((s) => s.open);
  const signedIn = useAuthStore((s) => s.hydrated && Boolean(s.user));

  return (
    <section aria-label="Membership rewards and top brands">
      {/* ── Join banner (guests only) ─────────────────────────────── */}
      {!signedIn ? (
        <div className="relative mb-12 w-full overflow-hidden rounded-card bg-primary md:mb-16">
          <Image
            src="/images/Container.png"
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 1440px"
            className="object-cover object-[72%_center] md:object-center"
          />

          {/* Scrim so white copy stays readable over the photo */}
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#264a2e] via-[#264a2e]/75 to-transparent"
            aria-hidden
          />

          <div className="relative z-10 flex min-h-[236px] flex-col items-start justify-center px-6 py-8 sm:px-10 lg:px-14">
            <h2 className="max-w-[460px] text-[22px] font-medium leading-[1.2] tracking-tight text-white sm:text-[28px] lg:text-[32px]">
              Join Repose, it&apos;s free
            </h2>
            <p className="mt-2.5 max-w-[400px] text-sm leading-relaxed text-white">
              Save the pieces you love, message sellers and start selling your
              own.
            </p>
            <button
              type="button"
              onClick={() => openAuth("signup")}
              className="mt-5 min-h-[44px] rounded-[8px] bg-white px-6 text-sm font-semibold text-primary transition-transform active:scale-[0.98]"
            >
              Create an account
            </button>
          </div>
        </div>
      ) : null}

      {/* ── Shop Top Brands + Slow Horizontal Marquee ──────────────── */}
      <div>
        <div className="relative flex items-center justify-between md:justify-center">
          <h2 className="text-xl font-semibold tracking-tight text-primary md:text-2xl">
            Shop top brands
          </h2>
          <Link
            href="/designers"
            className="inline-flex min-h-[44px] items-center text-xs font-medium text-primary underline underline-offset-4 hover:opacity-80 md:absolute md:right-0 md:text-sm"
          >
            All designers
          </Link>
        </div>

        <div className="relative left-1/2 mt-8 w-screen -ml-[50vw] overflow-hidden py-2 md:mt-10">
          <div className="animate-marquee">
            {[0, 1].map((halfIndex) => (
              <div
                key={halfIndex}
                aria-hidden={halfIndex === 1}
                className="flex shrink-0 items-center gap-12 pr-12 sm:gap-16 sm:pr-16 lg:gap-20 lg:pr-20"
              >
                {MARQUEE_HALF.map((brand, idx) => (
                  <Link
                    key={`${halfIndex}-${brand.name}-${idx}`}
                    href={`/search?brand=${encodeURIComponent(brand.name)}`}
                    tabIndex={isRepeat(halfIndex, idx) ? -1 : undefined}
                    aria-hidden={isRepeat(halfIndex, idx) || undefined}
                    aria-label={`Shop ${brand.name}`}
                    className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center opacity-90 transition-opacity duration-200 hover:opacity-100"
                  >
                    <Image
                      src={brand.src}
                      alt=""
                      width={brand.width}
                      height={brand.height}
                      className={`${brand.sizeClass} w-auto object-contain select-none`}
                    />
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
