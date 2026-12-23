import type { Metadata } from "next";
import { Providers } from "@/components/providers";
import { Suspense } from "react";
import { RouteProgress } from "@/components/layout/route-progress";
import { AppShell } from "@/components/layout/app-shell";
import { aileron, sarina } from "@/lib/fonts";
import { SHARE_IMAGE, SITE_URL } from "@/lib/site";
import "@/styles/globals.css";

const description = "Pre-loved fashion marketplace in the UAE.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Repose · Pre-loved fashion in the UAE",
    template: "%s · Repose",
  },
  description,
  openGraph: {
    siteName: "Repose",
    type: "website",
    locale: "en_AE",
    images: [SHARE_IMAGE],
  },
  twitter: { card: "summary_large_image" },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${aileron.variable} ${sarina.variable}`}>
      <body className={aileron.className}>
        <Providers>
          <Suspense fallback={null}>
            <RouteProgress />
          </Suspense>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
