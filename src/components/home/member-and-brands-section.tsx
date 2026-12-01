"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { useAuthModal } from "@/lib/auth-modal";
import { useToast } from "@/components/ui/toast";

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

export function MemberAndBrandsSection() {
  const [email, setEmail] = useState("");
  const openAuth = useAuthModal((s) => s.open);
  const { toast } = useToast();

  function handleJoinSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      toast("Please enter a valid email address", "error");
      return;
    }
    toast("Finish creating your account to claim 500 points", "success");
    setEmail("");
    openAuth("signup");
  }

  return (
    <section aria-label="Membership rewards and top brands">
      {/* ── Member Rewards Banner ──────────────────────────────────── */}
      <div className="relative w-full overflow-hidden rounded-[12px] bg-[#7c6d4d] sm:rounded-[16px]">
        <Image
          src="/images/Container.png"
          alt=""
          fill
          sizes="(max-width: 768px) 100vw, 1440px"
          className="object-cover object-[72%_center] md:object-center"
        />

        {/* Subtle mobile scrim so white copy remains crisp over the photo */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#7c6d4d]/85 via-[#7c6d4d]/55 to-transparent md:from-[#7c6d4d]/30 md:via-transparent"
          aria-hidden
        />

        <div className="relative z-10 flex min-h-[200px] flex-col justify-between gap-6 px-6 py-8 sm:px-10 sm:py-10 lg:min-h-[236px] lg:flex-row lg:items-center lg:px-14 lg:py-11">
          <div className="max-w-[490px]">
            <h2 className="text-[22px] font-medium leading-[1.2] tracking-tight text-white sm:text-[28px] lg:text-[32px]">
              Become a member and earn 500 points to spend on rewards
            </h2>
            <p className="mt-2.5 max-w-[440px] text-xs leading-relaxed text-white/85 sm:text-[13px]">
              Early access to drops, member-only pricing and free authentication
              on your first listing.
            </p>
          </div>

          <form
            onSubmit={handleJoinSubmit}
            noValidate
            className="flex w-full max-w-[430px] flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3"
          >
            <label htmlFor="member-join-email" className="sr-only">
              Email address
            </label>
            <input
              id="member-join-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="h-11 flex-1 rounded-[8px] bg-white px-4 text-sm text-[#1c1c1c] placeholder:text-[#8c8c8c] shadow-sm outline-none transition-shadow focus:ring-2 focus:ring-[#264a2e]"
            />
            <button
              type="submit"
              className="h-11 shrink-0 whitespace-nowrap rounded-[8px] bg-[#264a2e] px-6 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#1d3a23] active:scale-[0.98]"
            >
              Join Repose
            </button>
          </form>
        </div>
      </div>

      {/* ── Shop Top Brands + Slow Horizontal Marquee ──────────────── */}
      <div className="mt-12 md:mt-16">
        <div className="relative flex items-center justify-between md:justify-center">
          <h2 className="text-xl font-semibold tracking-tight text-[#1f4425] md:text-2xl">
            Shop top brands
          </h2>
          <Link
            href="/search"
            className="text-xs font-medium text-[#1f4425] underline underline-offset-4 hover:opacity-80 md:absolute md:right-0 md:text-sm"
          >
            All categories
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
                    tabIndex={halfIndex === 1 ? -1 : undefined}
                    aria-label={`Shop ${brand.name}`}
                    className="flex shrink-0 items-center justify-center opacity-90 transition-opacity duration-200 hover:opacity-100"
                  >
                    <Image
                      src={brand.src}
                      alt={halfIndex === 0 ? brand.name : ""}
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
