import Image from "@/components/ui/image";
import type { ReactNode } from "react";
import { Breadcrumbs, type Crumb } from "@/components/ui/page-header";
import { cn } from "@/lib/utils";

type Art = {
  src: string;
  /** CSS object-position that keeps the subject in frame. */
  position: string;
  /** Solid colour behind the text, matched to the photo. */
  bg: string;
  /** Light text on dark backgrounds, dark text on light ones. */
  tone: "light" | "dark";
};

/** Each category reuses a photo from the home page. */
const ART: Record<string, Art> = {
  women: {
    src: "/images/hero-banner-2-brown.png",
    position: "80% 30%",
    bg: "#e6d3bd",
    tone: "dark",
  },
  men: {
    src: "/images/Link.png",
    position: "50% 28%",
    bg: "#b0603f",
    tone: "light",
  },
  shoes: {
    src: "/images/ImageSlot.png",
    position: "50% 30%",
    bg: "#6f5a40",
    tone: "light",
  },
  bags: {
    src: "/images/ChatGPT Image Sep 2, 2026, 03_02_47 AM 1.png",
    position: "50% 62%",
    bg: "#ddd5c0",
    tone: "dark",
  },
  accessories: {
    src: "/images/hero-banner-2-sell-bg.png",
    position: "4% 100%",
    bg: "#ecdcc7",
    tone: "dark",
  },
  designers: {
    src: "/images/Container.png",
    position: "100% 50%",
    bg: "#8d7f5f",
    tone: "light",
  },
};

const FALLBACK: Art = {
  src: "/images/Hero-green-banner.png",
  position: "70% 30%",
  bg: "#264a2e",
  tone: "light",
};

/**
 * Full-bleed category banner in the style of the profile page: copy on a
 * solid panel to the left, the photo filling the right and fading into it.
 */
export function CategoryBanner({
  slug,
  eyebrow,
  title,
  description,
  meta,
  crumbs,
}: {
  slug: string;
  eyebrow?: string;
  title: string;
  description?: string | null;
  meta?: ReactNode;
  crumbs?: Crumb[];
}) {
  const art = ART[slug] ?? FALLBACK;
  const light = art.tone === "light";

  return (
    <header
      className="relative left-1/2 -ml-[50vw] -mt-4 w-screen overflow-hidden"
      style={{ backgroundColor: art.bg }}
    >
      {/* Photo: full width behind the copy on phones, right side on larger screens */}
      <div className="absolute inset-0 md:left-[38%]" aria-hidden>
        <Image
          src={art.src}
          alt=""
          fill
          priority
          sizes="(max-width: 768px) 100vw, 62vw"
          className="object-cover"
          style={{ objectPosition: art.position }}
        />
        {/* Fades the photo into the panel so the edge never shows */}
        <div
          className="absolute inset-0 md:hidden"
          style={{
            background: `linear-gradient(90deg, ${art.bg} 0%, ${art.bg}e6 45%, ${art.bg}66 100%)`,
          }}
        />
        <div
          className="absolute inset-y-0 left-0 hidden w-2/5 md:block"
          style={{
            background: `linear-gradient(90deg, ${art.bg} 0%, ${art.bg}00 100%)`,
          }}
        />
      </div>

      <div className="relative mx-auto flex min-h-[220px] w-full max-w-[1440px] flex-col justify-center px-5 py-8 sm:min-h-[260px] sm:px-8 md:min-h-[300px] lg:min-h-[340px] lg:px-10">
        <div className="max-w-[min(32rem,85%)] md:max-w-[34%]">
          {crumbs ? (
            <Breadcrumbs
              items={crumbs}
              className={cn(
                "mb-3 [&_a]:py-1 [&_span]:py-1",
                light
                  ? "[&_*]:!text-white/75 [&_a:hover]:!text-white"
                  : "[&_*]:!text-[#1c2b1e99]",
              )}
            />
          ) : null}
          {eyebrow ? (
            <p
              className={cn(
                "text-[11px] font-semibold uppercase tracking-[0.28em]",
                light ? "text-white/75" : "text-[#7a6a55]",
              )}
            >
              {eyebrow}
            </p>
          ) : null}
          <h1
            className={cn(
              "mt-2 text-[34px] font-semibold capitalize leading-[1.05] tracking-tight sm:text-[44px] lg:text-[56px]",
              light ? "text-white" : "text-primary",
            )}
          >
            {title}
          </h1>
          {description ? (
            <p
              className={cn(
                "mt-3 max-w-md text-sm leading-relaxed md:text-[15px]",
                light ? "text-white/85" : "text-[#1c2b1ebf]",
              )}
            >
              {description}
            </p>
          ) : null}
          {meta ? (
            <div
              className={cn(
                "mt-4 inline-flex items-center rounded-pill px-4 py-1.5 text-xs font-semibold",
                light
                  ? "bg-white/15 text-white backdrop-blur-sm"
                  : "bg-primary text-surface",
              )}
            >
              {meta}
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
