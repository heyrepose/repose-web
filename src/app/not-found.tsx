import { SearchX } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-sm flex-col items-center justify-center gap-4 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-accent-soft text-primary">
        <SearchX className="h-6 w-6" strokeWidth={1.75} />
      </span>
      <div>
        <h1 className="text-xl font-bold">We couldn&apos;t find that page</h1>
        <p className="mt-1 text-sm text-muted">
          The piece may have been sold or removed, or the link is wrong.
        </p>
      </div>
      <Link href="/search" className="w-full">
        <Button className="w-full">Browse listings</Button>
      </Link>
      <Link
        href="/"
        className="py-2 text-sm font-semibold text-primary underline-offset-2 hover:underline"
      >
        Back to home
      </Link>
    </div>
  );
}
