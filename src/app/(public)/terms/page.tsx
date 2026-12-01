import type { Metadata } from "next";
import Link from "next/link";
import {
  ContentPage,
  ContentSection,
} from "@/components/content/content-page";
import { SUPPORT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms (draft)",
  description: "Draft terms of use for Repose.",
  // Keep out of search results until a lawyer has approved the text.
  robots: { index: false },
};

/** Marks a point the business or its lawyer still has to settle. */
function Pending({ children }: { children: string }) {
  return (
    <span className="rounded bg-accent-soft px-1 font-medium text-text">
      [To be confirmed: {children}]
    </span>
  );
}

export default function TermsPage() {
  return (
    <ContentPage
      title="Terms of use"
      intro={
        <p
          role="note"
          className="rounded-card border border-primary bg-surface p-4 font-medium text-text"
        >
          Draft for legal review. These terms are not yet in force.
        </p>
      }
    >
      <ContentSection title="1. The service">
        <p>
          Repose is an online marketplace that lets people in the UAE buy and
          sell pre-loved fashion. The sale is between the buyer and the seller;
          Repose provides the platform and processes payment.{" "}
          <Pending>legal name, licence number and address of the operator</Pending>
        </p>
      </ContentSection>
      <ContentSection title="2. Your account">
        <p>
          Give accurate details, keep your sign-in details private and tell us if
          someone else has used your account. You are responsible for what happens
          under it. <Pending>minimum age</Pending>
        </p>
      </ContentSection>
      <ContentSection title="3. Listings">
        <ul>
          <li>You must own the item and have the right to sell it.</li>
          <li>
            Photos and descriptions must show the actual item and disclose faults.
          </li>
          <li>Counterfeit, stolen or unlawful items are not allowed.</li>
          <li>We may remove a listing that breaks these terms.</li>
        </ul>
      </ContentSection>
      <ContentSection title="4. Buying and payment">
        <p>
          Prices are in UAE dirhams (AED). Payment is made by card through Stripe
          and held until the buyer confirms receipt, or automatically 7 days after
          shipping. <Pending>delivery charges and who pays them</Pending>
        </p>
      </ContentSection>
      <ContentSection title="5. Selling and payouts">
        <p>
          Repose takes a 10% commission from the sale price. Sellers must complete
          Stripe&apos;s identity checks before shipping. Earnings become available
          to withdraw 7 days after receipt.{" "}
          <Pending>taxes, including VAT on the commission</Pending>
        </p>
      </ContentSection>
      <ContentSection title="6. Shipping">
        <p>
          The seller ships the item and provides the courier name and tracking
          number.{" "}
          <Pending>shipping deadline and what happens if it is missed</Pending>
        </p>
      </ContentSection>
      <ContentSection title="7. Problems, returns and refunds">
        <p>
          A buyer may open a dispute from the order page before confirming
          receipt.{" "}
          <Pending>
            when a refund is due, return conditions and decision timelines
          </Pending>
        </p>
      </ContentSection>
      <ContentSection title="8. Conduct">
        <p>
          Do not harass others, arrange payment outside Repose, post misleading
          content or interfere with the service.
        </p>
      </ContentSection>
      <ContentSection title="9. Suspension and closing your account">
        <p>
          We may suspend or close an account that breaks these terms. You may
          close your account at any time; records we must keep for completed
          orders are retained.
        </p>
      </ContentSection>
      <ContentSection title="10. Liability and law">
        <p>
          <Pending>limitation of liability, governing law and courts</Pending>
        </p>
      </ContentSection>
      <ContentSection title="11. Changes and contact">
        <p>
          We will tell you about important changes to these terms. Questions:{" "}
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="font-medium text-primary"
          >
            {SUPPORT_EMAIL}
          </a>
          . See also our{" "}
          <Link href="/privacy" className="font-medium text-primary">
            privacy summary
          </Link>
          .
        </p>
      </ContentSection>
    </ContentPage>
  );
}
