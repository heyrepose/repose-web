import type { Metadata } from "next";
import Link from "next/link";
import {
  ContentPage,
  ContentSection,
} from "@/components/content/content-page";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About",
  description: "Repose is a marketplace for pre-loved fashion in the UAE.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <ContentPage
      title="About Repose"
      intro={
        <p>
          Repose is a marketplace for pre-loved fashion in the UAE, where people
          buy and sell clothing, shoes, bags and accessories directly with each
          other.
        </p>
      }
    >
      <ContentSection title="Why pre-loved">
        <p>
          Good pieces deserve more than one wardrobe. Passing them on gives them
          a longer life, frees up space for the seller and gives the buyer
          something second-hand instead of new.
        </p>
      </ContentSection>
      <ContentSection title="How it works">
        <ul>
          <li>Sellers list an item with photos, its condition and a price.</li>
          <li>Buyers can message the seller and pay securely by card.</li>
          <li>Payment is held until the buyer receives the item.</li>
          <li>Buyers review sellers, so others know who they are buying from.</li>
        </ul>
      </ContentSection>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/search">
          <Button>Browse listings</Button>
        </Link>
        <Link href="/sell">
          <Button variant="outline">Sell an item</Button>
        </Link>
      </div>
    </ContentPage>
  );
}
