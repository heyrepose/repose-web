import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import {
  ContentPage,
  ContentSection,
} from "@/components/content/content-page";

export const metadata: Metadata = {
  title: "Help",
  description: "Answers about buying and selling on Repose.",
  alternates: { canonical: "/help" },
};

type Faq = { q: string; a: string };

/** Answers describe how the app behaves today; update them when it changes. */
const GROUPS: Array<{ id: string; title: string; items: Faq[] }> = [
  {
    id: "account",
    title: "Your account",
    items: [
      {
        q: "Do I need an account to browse?",
        a: "No. You only need one to save items, message a seller, buy or sell.",
      },
      {
        q: "How do I sign up?",
        a: "With your phone number or email address. A phone number is confirmed with a code. Where Google sign-in is shown, you can use that instead.",
      },
      {
        q: "I forgot my password.",
        a: "Choose “Forgot password?” on the log in screen and follow the steps.",
      },
    ],
  },
  {
    id: "buying",
    title: "Buying",
    items: [
      {
        q: "How do I pay?",
        a: "By card on a secure payment page run by Stripe. Repose never sees or stores your card details.",
      },
      {
        q: "When does the seller get my money?",
        a: "Your payment is held until you confirm that the item arrived. If you don't respond, the order is confirmed automatically 7 days after it was shipped.",
      },
      {
        q: "Can I cancel an order?",
        a: "You can cancel before you pay. After payment, open a dispute from the order page if something is wrong.",
      },
      {
        q: "Something is wrong with my order.",
        a: "Open the order and choose “Open a dispute” before you confirm receipt. Our team reviews it.",
      },
    ],
  },
  {
    id: "payouts",
    title: "Getting paid",
    items: [
      {
        q: "What does it cost to sell?",
        a: "Listing is free. When an item sells, a 10% commission is taken from the price. Buyers pay the price you set.",
      },
      {
        q: "What do I need before I can ship?",
        a: "Set up payouts from your wallet. Stripe asks you to verify your identity and bank details.",
      },
      {
        q: "When can I withdraw my earnings?",
        a: "Earnings appear in your wallet once the buyer receives the item, and become available to withdraw after 7 days.",
      },
    ],
  },
];

export default function HelpPage() {
  return (
    <ContentPage
      title="Help"
      intro={
        <p>
          Repose is a peer-to-peer marketplace for pre-loved fashion in the UAE.
          Find answers below, or{" "}
          <Link href="/contact" className="font-medium text-primary">
            contact us
          </Link>
          .
        </p>
      }
    >
      <ContentSection id="selling" title="Selling guide">
        <ol>
          <li>Start a listing and choose a category.</li>
          <li>Add a title, condition and price in AED.</li>
          <li>Add up to 5 photos. At least one is required.</li>
          <li>Preview and publish. Brand and description are optional.</li>
          <li>When it sells, ship it and enter the tracking number.</li>
        </ol>
        <Link
          href="/sell"
          className="inline-flex min-h-[44px] items-center font-medium text-primary"
        >
          Start selling →
        </Link>
      </ContentSection>

      <ContentSection id="conditions" title="Item conditions">
        <ul>
          <li>
            <span className="font-medium text-text">New with tags</span>: unworn,
            original tags attached.
          </li>
          <li>
            <span className="font-medium text-text">New without tags</span>:
            unworn, tags removed.
          </li>
          <li>
            <span className="font-medium text-text">Very good</span>: light wear,
            no major flaws.
          </li>
          <li>
            <span className="font-medium text-text">Good</span>: visible wear,
            still fully wearable.
          </li>
          <li>
            <span className="font-medium text-text">Satisfactory</span>: heavily
            worn or with minor repairs; faults described.
          </li>
        </ul>
      </ContentSection>

      {GROUPS.map((group) => (
        <ContentSection key={group.id} id={group.id} title={group.title}>
          <div className="divide-y divide-card-border rounded-card border border-card-border bg-surface">
            {group.items.map((item) => (
              <details key={item.q} className="group px-4">
                <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-3 py-2 font-medium text-text [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <ChevronDown
                    className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180"
                    aria-hidden
                  />
                </summary>
                <p className="pb-4">{item.a}</p>
              </details>
            ))}
          </div>
        </ContentSection>
      ))}

      <ContentSection id="safety" title="Safety">
        <ul>
          <li>Pay only through Repose checkout. Never send money any other way.</li>
          <li>Never share verification codes or card details in chat.</li>
          <li>Report a suspicious listing with the report button on its page.</li>
          <li>Check the seller&apos;s rating and reviews before you buy.</li>
        </ul>
      </ContentSection>
    </ContentPage>
  );
}
