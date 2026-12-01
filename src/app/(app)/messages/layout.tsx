import type { Metadata } from "next";
import type { ReactNode } from "react";
import { MessagesShell } from "@/components/chat/messages-shell";

export const metadata: Metadata = {
  title: { default: "Messages", template: "%s · Repose" },
  robots: { index: false },
};

export default function Layout({ children }: { children: ReactNode }) {
  return <MessagesShell>{children}</MessagesShell>;
}
