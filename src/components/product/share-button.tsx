"use client";

import { Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { shareLink } from "@/lib/share";

export function ShareButton({ path, title }: { path: string; title: string }) {
  const { toast } = useToast();

  async function share() {
    const result = await shareLink(`${window.location.origin}${path}`, title);
    if (result === "copied") toast("Link copied", "success");
    if (result === "failed") toast("Could not copy link", "error");
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label="Share"
      onClick={share}
    >
      <Share2 className="h-5 w-5" />
    </Button>
  );
}
