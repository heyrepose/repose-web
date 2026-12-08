import Image from "@/components/ui/image";
import Link from "next/link";

interface StepItem {
  number: number;
  title: string;
  description: string;
}

/** Must match how selling works today (see /help). */
const STEPS: StepItem[] = [
  {
    number: 1,
    title: "List it",
    description: "Add a photo, category, condition and price. Listing is free.",
  },
  {
    number: 2,
    title: "Ship when it sells",
    description: "Send it to your buyer and add the tracking number.",
  },
  {
    number: 3,
    title: "Get paid",
    description:
      "You keep 90% of the price. Withdraw 7 days after your buyer receives it.",
  },
];

const IPHONE_FRAME = "/images/mockup_apple_iphone_17_pro_max_2025_7fb15b841f (2) 1.png";
const PERSON_IMAGE = "/images/ChatGPT Image Sep 2, 2026, 03_02_47 AM 1.png";

export function ClosetWorthBanner() {
  return (
    <section className="relative w-full overflow-hidden rounded-[20px] sm:rounded-[24px] md:rounded-[32px] bg-surface text-text">
      <div className="relative flex flex-col lg:flex-row items-stretch lg:items-end justify-between min-h-[460px] lg:min-h-[540px]">
        {/* Left column: Text & steps */}
        <div className="flex flex-col justify-center px-6 pt-8 pb-6 sm:px-10 sm:pt-12 sm:pb-8 md:px-14 md:pt-14 md:pb-10 lg:py-14 lg:pl-14 lg:pr-4 lg:max-w-[560px] xl:max-w-[600px] z-20 shrink-0">
          {/* Badge */}
          <div>
            <span className="inline-block rounded-[5px] bg-accent-soft px-3 py-1.5 text-[10px] md:text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
              Free to list
            </span>
          </div>

          {/* Headline */}
          <h2 className="mt-4 sm:mt-5 text-[26px] leading-[1.14] sm:text-[34px] md:text-[40px] lg:text-[46px] font-medium tracking-tight text-primary">
            Your closet is worth more
            <br />
            than you think.
          </h2>

          {/* 3 Steps */}
          <div className="mt-6 sm:mt-8 flex flex-col gap-4 sm:gap-6">
            {STEPS.map((step) => (
              <div key={step.number} className="flex items-start gap-3.5 sm:gap-4">
                <div className="flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-full border border-primary text-[11px] sm:text-xs font-normal text-primary">
                  {step.number}
                </div>
                <div className="flex flex-col">
                  <h3 className="text-sm sm:text-[15px] font-semibold text-primary leading-snug">
                    {step.title}
                  </h3>
                  <p className="mt-0.5 text-xs sm:text-[13px] text-muted leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* CTA Button */}
          <div className="mt-7 sm:mt-9">
            <Link
              href="/sell"
              className="inline-flex items-center justify-center rounded-[8px] bg-primary px-6 py-3 sm:px-7 sm:py-3.5 text-sm sm:text-[15px] font-semibold text-white shadow-[0_4px_14px_rgba(35,67,41,0.22)] transition-all duration-200 hover:opacity-90 active:scale-[0.98]"
            >
              Start a listing
            </Link>
          </div>
        </div>

        {/*
          Right column. The frame art is the top part of a phone and the photo
          has a flat bottom edge, so both must end on the card's bottom edge.
        */}
        <div className="pointer-events-none flex min-w-0 flex-1 select-none items-end justify-center self-stretch lg:justify-end lg:pr-6 xl:pr-10">
          <div className="relative aspect-[2090/1810] w-full max-w-[440px] lg:max-w-[560px]">
            {/* translate-y removes the transparent margin under the photo */}
            <div className="absolute bottom-0 left-[-17%] z-10 aspect-[1797/1671] w-[110%] translate-y-[8.14%]">
              <Image
                src={PERSON_IMAGE}
                alt=""
                fill
                sizes="(max-width: 768px) 480px, 620px"
                className="object-contain"
              />
            </div>

            <Image
              src={IPHONE_FRAME}
              alt=""
              fill
              sizes="(max-width: 768px) 440px, 560px"
              className="z-20 object-contain drop-shadow-[-16px_18px_36px_rgba(0,0,0,0.16)]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
