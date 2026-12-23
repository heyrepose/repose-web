import type { Metadata } from "next";
import Link from "next/link";
import {
  ContentPage,
  ContentSection,
} from "@/components/content/content-page";
import { ContactForm } from "@/components/content/contact-form";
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
          . For anything else, use the form below or email us at{" "}
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="font-bold text-primary underline-offset-4 hover:underline"
          >
            {SUPPORT_EMAIL}
          </a>
          .
        </p>
      }
    >
      <ContentSection title="Send us a message">
        <ContactForm />
      </ContentSection>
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
