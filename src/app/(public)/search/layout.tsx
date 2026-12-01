import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: { default: "Explore", template: "%s · Repose" },
  description:
    "Search pre-loved fashion from closets across the UAE.",
  alternates: { canonical: "/search" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
