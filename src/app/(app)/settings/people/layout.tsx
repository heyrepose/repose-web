import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: { default: "Following & blocked", template: "%s · Repose" },
  robots: { index: false },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
