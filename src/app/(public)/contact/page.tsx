import type { Metadata } from "next";
import Link from "next/link";
import {
  ContentPage,
  ContentSection,
} from "@/components/content/content-page";
import { SUPPORT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "How to reach the Repose team.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <ContentPage
      title="Contact us"
      intro={
        <p>
          Many questions are answered in{" "}
          <Link href="/help" className="font-medium text-primary">
            Help
          </Link>
          . For anything else, email us.
        </p>
      }
    >
      <a
        href={`mailto:${SUPPORT_EMAIL}`}
        className="mt-6 inline-flex min-h-[52px] items-center rounded-pill bg-primary px-6 text-sm font-semibold text-surface"
      >
        {SUPPORT_EMAIL}
      </a>
      <ContentSection title="What to include">
        <ul>
          <li>For an order, the order number shown on its page.</li>
          <li>For a listing or seller, the link.</li>
          <li>For your account, write from the email address on it.</li>
          <li>Never send passwords, verification codes or card numbers.</li>
        </ul>
      </ContentSection>
      <ContentSection title="Problems with an order">
        <p>
          Open a dispute from the{" "}
          <Link href="/orders" className="font-medium text-primary">
            order page
          </Link>{" "}
          before you confirm receipt, so the payment stays on hold while we look.
        </p>
      </ContentSection>
    </ContentPage>
  );
}
