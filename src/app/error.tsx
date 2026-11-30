"use client";

import { TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-sm flex-col items-center justify-center gap-4 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-accent-soft text-primary">
        <TriangleAlert className="h-6 w-6" strokeWidth={1.75} />
      </span>
      <div>
        <h1 className="text-xl font-bold">Something went wrong</h1>
        <p className="mt-1 text-sm text-muted">
          Please try again. If it keeps happening, contact us.
        </p>
      </div>
      <Button className="w-full" onClick={reset}>
        Try again
      </Button>
      <Link
        href="/"
        className="py-2 text-sm font-semibold text-primary underline-offset-2 hover:underline"
      >
        Back to home
      </Link>
    </div>
  );
}
